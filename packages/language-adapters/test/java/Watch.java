import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.lang.classfile.ClassFile;
import java.lang.classfile.ClassHierarchyResolver;
import java.lang.classfile.ClassModel;
import java.lang.classfile.ClassTransform;
import java.lang.classfile.CodeBuilder;
import java.lang.classfile.CodeElement;
import java.lang.classfile.CodeTransform;
import java.lang.classfile.MethodModel;
import java.lang.classfile.MethodTransform;
import java.lang.classfile.Opcode;
import java.lang.classfile.instruction.FieldInstruction;
import java.lang.classfile.instruction.ReturnInstruction;
import java.lang.constant.ClassDesc;
import java.lang.constant.ConstantDescs;
import java.lang.constant.MethodTypeDesc;
import java.lang.reflect.AccessFlag;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Loads the classes of a lesson so that a runner sees them work, as the Python runners do when they
 * wrap a method. Each watched method reports its class when it starts, with its first argument if
 * that is an object, and each watched constructor reports the fields that it sets and the moment it
 * returns. The class file API of the JDK writes these reports into the loaded code. The class files
 * stay as the compiler made them, and nothing else of their code changes.
 *
 * <p>A runner reaches the watched classes only through this loader and reflection: a class that it
 * named in its own code would come from the class path, unwatched.
 */
public final class Watch extends ClassLoader {
    /** A watched method that started: the simple name of its class, its name and its argument. */
    public record Entry(String owner, String method, Object argument) {}

    /** A field that a constructor of a class set, or, without a field, the return of the constructor. */
    private record Construction(String owner, String field) {}

    /** A request that a compiled program could not make, such as a method that a class lacks. */
    public static final class Refused extends Exception {
        private static final long serialVersionUID = 1L;

        Refused(String message) {
            super(message);
        }
    }

    private static final ClassDesc WATCH = ClassDesc.of("Watch");
    private static final List<Entry> ENTRIES = new ArrayList<>();
    private static final List<Construction> CONSTRUCTION = new ArrayList<>();

    private final List<String> prefixes;
    private final Set<String> methods;
    private final boolean constructors;

    /**
     * Watches the classes whose binary names start with one of the prefixes, such as `vehicles.`:
     * the methods with the given names, and the constructors if asked to.
     */
    public Watch(List<String> prefixes, Set<String> methods, boolean constructors) {
        super(Watch.class.getClassLoader());
        this.prefixes = List.copyOf(prefixes);
        this.methods = Set.copyOf(methods);
        this.constructors = constructors;
    }

    public static void entered(String owner, String method, Object argument) {
        ENTRIES.add(new Entry(owner, method, argument));
    }

    public static void assigned(String owner, String field) {
        CONSTRUCTION.add(new Construction(owner, field));
    }

    public static void returned(String owner) {
        CONSTRUCTION.add(new Construction(owner, null));
    }

    /** The methods that started since the last call, which forgets them. */
    public static List<Entry> entries() {
        List<Entry> copy = List.copyOf(ENTRIES);
        ENTRIES.clear();
        return copy;
    }

    /**
     * The constructors that returned since the last call, which forgets them, in the order in which
     * they returned, each with the fields set after the constructor before it returned, such as
     * {@code Vehicle:wheels,speed}. A field of another class carries the name of its class, as in
     * {@code Vehicle:Truck.cargo,wheels,speed}: Java lets a constructor set a field of its own class
     * before it calls the constructor above it, and then the part above is not built first.
     */
    public static List<String> parts() {
        List<String> parts = new ArrayList<>();
        List<Construction> fields = new ArrayList<>();
        for (Construction step : CONSTRUCTION) {
            if (step.field() != null) {
                fields.add(step);
                continue;
            }
            List<String> written = fields.stream()
                    .map(field -> field.owner().equals(step.owner()) ? field.field() : field.owner() + "." + field.field())
                    .toList();
            parts.add(step.owner() + ":" + String.join(",", written));
            fields.clear();
        }
        CONSTRUCTION.clear();
        return parts;
    }

    /** The name of a class without its package and without the class that encloses it. */
    public static String simpleName(String binaryName) {
        String name = binaryName.substring(binaryName.lastIndexOf('.') + 1);
        return name.substring(name.lastIndexOf('$') + 1);
    }

    /** A class of the lesson, loaded and watched by this loader. */
    public Class<?> type(String binaryName) {
        try {
            return Class.forName(binaryName, true, this);
        } catch (ClassNotFoundException missing) {
            throw new IllegalStateException(binaryName + " is not a class of the lesson", missing);
        }
    }

    /** Makes an object with the constructor that takes as many arguments as given. */
    public Object make(String binaryName, Object... arguments) {
        for (Constructor<?> constructor : type(binaryName).getDeclaredConstructors()) {
            if (constructor.getParameterCount() != arguments.length) continue;
            constructor.setAccessible(true);
            try {
                return constructor.newInstance(arguments);
            } catch (InvocationTargetException thrown) {
                throw new IllegalStateException(thrown.getCause());
            } catch (ReflectiveOperationException failed) {
                throw new IllegalStateException(failed);
            }
        }
        throw new IllegalStateException(binaryName + " has no constructor for " + Arrays.toString(arguments));
    }

    /**
     * Calls a method that the class of the object, or a class above it, does not keep private, as
     * the program of the lesson would call it. A method that no such class has is refused, as the
     * compiler refuses it.
     */
    public static Object call(Object target, String name, Object... arguments) throws Refused {
        Method found = null;
        for (Class<?> type = target.getClass(); type != null && found == null; type = type.getSuperclass()) {
            for (Method method : type.getDeclaredMethods()) {
                if (!method.accessFlags().contains(AccessFlag.PRIVATE)
                        && method.getName().equals(name)
                        && method.getParameterCount() == arguments.length) {
                    found = method;
                    break;
                }
            }
        }
        if (found == null) throw new Refused(target.getClass().getName() + " offers no " + name);
        found.setAccessible(true);
        try {
            return found.invoke(target, arguments);
        } catch (InvocationTargetException thrown) {
            if (thrown.getCause() instanceof RuntimeException failure) throw failure;
            throw new IllegalStateException(thrown.getCause());
        } catch (IllegalAccessException failed) {
            throw new IllegalStateException(failed);
        }
    }

    /**
     * Reads a field as a program does: only a public one, of the class of the object or of a class
     * above it. A field that a program cannot read stops the runner.
     */
    public static Object field(Object target, String name) {
        try {
            return target.getClass().getField(name).get(target);
        } catch (ReflectiveOperationException failed) {
            throw new IllegalStateException(failed);
        }
    }

    /**
     * Writes a field as a program does: only a public one that is not final. The compiler refuses a
     * program that writes any other field, so this refuses it too.
     */
    public static void setField(Object target, String name, Object value) throws Refused {
        try {
            target.getClass().getField(name).set(target, value);
        } catch (NoSuchFieldException | IllegalAccessException refused) {
            throw new Refused(target.getClass().getName() + " lets no program write " + name);
        }
    }

    /** Calls a static method of a class of the lesson that the class does not keep private. */
    public Object callStatic(String binaryName, String name, Object... arguments) {
        for (Method method : type(binaryName).getDeclaredMethods()) {
            Set<AccessFlag> flags = method.accessFlags();
            if (method.getName().equals(name)
                    && method.getParameterCount() == arguments.length
                    && flags.contains(AccessFlag.STATIC)
                    && !flags.contains(AccessFlag.PRIVATE)) {
                method.setAccessible(true);
                try {
                    return method.invoke(null, arguments);
                } catch (InvocationTargetException thrown) {
                    throw new IllegalStateException(thrown.getCause());
                } catch (IllegalAccessException failed) {
                    throw new IllegalStateException(failed);
                }
            }
        }
        throw new IllegalStateException(binaryName + " has no static method " + name);
    }

    /** The simple names of the interfaces that a class names itself after {@code implements}. */
    public List<String> interfaces(String binaryName) {
        return Arrays.stream(type(binaryName).getInterfaces())
                .map(type -> simpleName(type.getName()))
                .toList();
    }

    /** Calls a method that a runner knows to be there, such as a getter. */
    public static Object get(Object target, String name, Object... arguments) {
        try {
            return call(target, name, arguments);
        } catch (Refused refused) {
            throw new IllegalStateException(refused);
        }
    }

    /**
     * The names among these that the class writes itself as methods, in the order given. A method
     * that the compiler added, such as a bridge, is not written in the class.
     */
    public List<String> declares(String binaryName, List<String> names) {
        Set<String> own = new HashSet<>();
        for (Method method : type(binaryName).getDeclaredMethods()) {
            if (!method.isSynthetic()) own.add(method.getName());
        }
        return names.stream().filter(own::contains).toList();
    }

    /** The simple name of the class above, or null when it is {@code Object}. */
    public String base(String binaryName) {
        Class<?> above = type(binaryName).getSuperclass();
        return above == null || above == Object.class ? null : simpleName(above.getName());
    }

    /** Sets a static field of a class of the lesson, as the program of the lesson does. */
    public void setStatic(String binaryName, String name, Object value) {
        try {
            Field field = type(binaryName).getDeclaredField(name);
            field.setAccessible(true);
            field.set(null, value);
        } catch (ReflectiveOperationException failed) {
            throw new IllegalStateException(failed);
        }
    }

    @Override
    protected Class<?> loadClass(String name, boolean resolve) throws ClassNotFoundException {
        if (prefixes.stream().noneMatch(name::startsWith)) return super.loadClass(name, resolve);
        synchronized (getClassLoadingLock(name)) {
            Class<?> loaded = findLoadedClass(name);
            if (loaded == null) {
                byte[] code = watched(original(name));
                loaded = defineClass(name, code, 0, code.length);
            }
            if (resolve) resolveClass(loaded);
            return loaded;
        }
    }

    private byte[] original(String name) throws ClassNotFoundException {
        try (InputStream in = getParent().getResourceAsStream(name.replace('.', '/') + ".class")) {
            if (in == null) throw new ClassNotFoundException(name);
            return in.readAllBytes();
        } catch (IOException failed) {
            throw new UncheckedIOException(failed);
        }
    }

    private byte[] watched(byte[] code) {
        ClassFile files = ClassFile.of(ClassFile.ClassHierarchyResolverOption.of(ClassHierarchyResolver
                .defaultResolver()
                .orElse(ClassHierarchyResolver.ofResourceParsing(getParent()))));
        ClassModel model = files.parse(code);
        ClassDesc self = model.thisClass().asSymbol();
        String owner = simpleName(model.thisClass().asInternalName().replace('/', '.'));
        ClassTransform transform = (builder, element) -> {
            if (element instanceof MethodModel method && isWatched(method)) {
                builder.transformMethod(method, MethodTransform.transformingCode(codeOf(owner, self, method)));
            } else {
                builder.with(element);
            }
        };
        return files.transformClass(model, transform);
    }

    private boolean isWatched(MethodModel method) {
        String name = method.methodName().stringValue();
        return name.equals("<init>") ? constructors : methods.contains(name);
    }

    private static CodeTransform codeOf(String owner, ClassDesc self, MethodModel method) {
        String name = method.methodName().stringValue();
        if (name.equals("<init>")) {
            // Before each field of its own class that a constructor sets, and before it returns. The
            // reference to the enclosing object of an inner class is no field of the lesson.
            return (code, element) -> {
                if (element instanceof FieldInstruction field
                        && field.opcode() == Opcode.PUTFIELD
                        && field.owner().asSymbol().equals(self)
                        && !field.name().stringValue().startsWith("this$")) {
                    code.ldc(owner).ldc(field.name().stringValue()).invokestatic(WATCH, "assigned",
                            MethodTypeDesc.of(ConstantDescs.CD_void, ConstantDescs.CD_String, ConstantDescs.CD_String));
                }
                if (element instanceof ReturnInstruction) {
                    code.ldc(owner).invokestatic(WATCH, "returned",
                            MethodTypeDesc.of(ConstantDescs.CD_void, ConstantDescs.CD_String));
                }
                code.with(element);
            };
        }
        boolean isStatic = method.flags().has(AccessFlag.STATIC);
        List<ClassDesc> parameters = method.methodTypeSymbol().parameterList();
        boolean passesObject = !parameters.isEmpty() && !parameters.getFirst().isPrimitive();
        return new CodeTransform() {
            @Override
            public void atStart(CodeBuilder code) {
                code.ldc(owner).ldc(name);
                if (passesObject) code.aload(isStatic ? 0 : 1);
                else code.aconst_null();
                code.invokestatic(WATCH, "entered", MethodTypeDesc.of(ConstantDescs.CD_void,
                        ConstantDescs.CD_String, ConstantDescs.CD_String, ConstantDescs.CD_Object));
            }

            @Override
            public void accept(CodeBuilder code, CodeElement element) {
                code.with(element);
            }
        };
    }
}
