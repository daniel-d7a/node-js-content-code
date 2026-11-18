function User(name, age) {
  /// properties / attributes
  this.name = name;
  this.age = age;
}

/// methods
User.prototype.sayHello = function () {
  console.log(`hello, my name is ${this.name} and I am ${this.age} years old`);
};

const user1 = new User("eyad", 30);
const user2 = new User("3abas", 40);

function Student(name, age, grade) {
  User.call(this, name, age);
  // this.name = name
  // this.age = age
  this.grade = grade;
}

Student.prototype = Object.create(User.prototype);

Student.prototype.constructor = Student;

const s1 = new Student("ahmed", 20, 3.5);

// s1.user2.sayHello();

// console.log(user1.company_name);
// console.log(user2.company_name);

// const user = {
//   name: "eyad",
//   age: 30,
//   hobbies: ["reading", "gaming"],
//   sayHello: function () {
//     console.log("hello");
//   },
// };

// user.sayHello()

// console.log(user.hobbies);

class Vehicle {
  constructor(make, model) {
    this.make = make;
    this.model = model;
  }

  beep() {
    console.log(`the ${this.make} ${this.model} is honking`);
  }
}

const v1 = new Vehicle("porche", "718");
// v1.beep();

/// parent -> child
/// base -> derived
/// super -> sub

class Plane extends Vehicle {
  constructor(make, model, engine_type) {
    super(make, model);
    this.engine_type = engine_type;
  }
}

class Car extends Vehicle {
  constructor(make, model, color) {
    super(make, model);
    this.color = color;
  }

  display() {
    console.log("make:", this.make);
    console.log("model:", this.model);
    console.log("color:", this.color);
    this.beep();
  }

  beep() {
    console.log(`the ${this.color} ${this.make} ${this.model} is honking`);
  }
}

const c1 = new Car("mclaren", "speed tail", "sky blue");

const c2 = new Car("mercedes", "mclaren slr", "silver");

const d = new Date(2010, 5, 20);
const d2 = new Date();
const d3 = new Date(Date.now() + 1000 * 60 * 60 * 24);

// console.log(d.toDateString());
// console.log(d2.toDateString());
// console.log(d3.toDateString());

const x = 10;

Array.prototype.eyad = function () { };

class MyArray extends Array{

}

function eyad(arr) {
  
}

const arr = new Array();
