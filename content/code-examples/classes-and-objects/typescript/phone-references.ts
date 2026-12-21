// @region snippet
class Phone {
  ringing = false;

  ring(): void {
    this.ringing = true;
  }
}

const phoneA = new Phone();
const phoneB = new Phone();
const workPhone = phoneA; // a second name, not a second phone

workPhone.ring();

console.log(phoneA.ringing);
console.log(phoneB.ringing);
console.log(workPhone === phoneA);
// @end
