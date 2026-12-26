# 0026: Java programs are compact source files, and the parity tests watch the classes with the class-file API

Accepted, 2026-12-26.

## Context

Java is the fourth language (B-17). [ADR 0022](0022-programming-languages.md) says how it is checked: every program runs in CI, warnings are errors, a program that the compiler refuses on purpose fails with the message that the lesson shows, and runners in Java read one action per line. Three questions were open. How can a Java program stay as short as the others? How can a runner see which methods ran and in which order the constructors set the fields, as the tests of the other languages do? And what about texts that assume an error appears while the program runs, or labels that always write `name: Type`?

## Decision

- **Programs are compact source files** ([JLS 7.3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-7.html#jls-7.3), [8.1.8](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.1.8)): `void main()` and `IO.println`, with the packages of `java.base` imported by themselves. The classes of a lesson are public classes in a package of their own, such as `vehicles`. The classes of a transfer step sit in the file of its program and become members of its implicit class, such as `Tickets$Ticket`.
- **The runners watch the classes with the class-file API of the JDK** ([`java.lang.classfile`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/classfile/package-summary.html)). [`Watch.java`](../../packages/language-adapters/test/java/Watch.java) loads the classes of a lesson and adds a call at the start of each watched method, and before each field assignment and each return of a constructor. The files that learners read stay unchanged.
- **The construction is one ordered list** of the fields that were set and the constructors that returned, because Java 25 lets a constructor set its own fields before `super(…)` ([JLS 6.5.6.1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-6.html#jls-6.5.6.1), [8.8.7](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.8.7)).
- **What the code panel writes is compiled as well,** beside the classes. Its errors must stand at the lines where the panel announces them.
- **Texts that depend on when an error appears choose by language.** In Java nothing runs, and the output reads "The compiler refuses it". Developer mode writes typed names as the language does (`Truck truck`), and `extendsClause` writes the class too (`Truck extends Vehicle`).
- **CI installs the JDK build that the checks ran with,** Temurin 25.0.4+7, through `actions/setup-java` pinned to a commit, and stops if the signature of the download does not verify. A failed compilation on an older JDK names its version.

## Alternatives

- **`public static void main(String[] args)` in a class around every program.** Ceremony before the first idea of a lesson, which the other languages do not need.
- **A Java agent, or a bytecode library such as ASM or Byte Buddy.** An agent needs a JAR with a manifest and a flag at start. A library brings a supply chain of its own, for what the JDK offers.
- **Print statements in the lesson classes.** Learners would read lines that exist only for the tests.
- **The debugger interface (JDI).** The same events, at the cost of a second virtual machine per runner and much slower tests.
- **Reading only the source.** It cannot tell which `honk` a call reaches.

## Consequences

- All seven lessons are offered in Java: 40 programs in 63 files. 9 runners with 2 shared classes let the seven parity tests compare the Java classes with the simulations.
- The checks found three texts that were true only for languages that meet the error while the program runs (lessons 3.1, 4.1 and 5.1), and ten labels in six lessons that always wrote `name: Type`, four of them only in the final check. Each has a test in Java now. The captions of lessons 4.1 and 5.1 were wrong for TypeScript too, whose compiler refuses the same call, and now say so.
- The unit tests need the JDK 25, and name it when it is missing or older.
- The class-file API is final since JDK 24, and `Watch` changes if a later JDK changes it. Dependabot updates the pinned action, not `java-version`, so the JDK of CI is raised by hand, together with the JDK of the computers that run the checks.
- C# and C++ remain (B-17). Their runners need their own way to watch the classes.
