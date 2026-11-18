let username: string = "ahmed";

function add(a: number, b?: number): number[] {
  return [a, b || 0];
}

function sayHello(name: string): void {
  console.log("hello", name);
}

let numbers = [1, 2, 3];

type MapperFn = (val: number) => string;

let doubles = numbers.map((n) => {
  return `${n}`;
});

// type User = { name: string; age?: number };

type str = string;
type strOrNum = string | number;
type fn = (a: number) => string;

interface User {
  name: string;
  age?: number;
}

function logUser(user?: User) {
  console.log(
    `hello my name is ${user?.name.toUpperCase()}, I am ${user?.age} years old`,
  );
}

function addUser(user: User) {}

logUser({
  name: "eyad",
  // age: 20
});

logUser();

function mapArray(arr: number[], mapperFn: (n: number) => string): string[] {
  return arr.map(mapperFn);
}

const strings = mapArray([10, 20, 30], (val) => `${val * val}`);

type NumString = number | string;

function logger(msg: NumString) {
  console.log(msg);
}

logger("test");
logger(10);

abstract class Vehicle {
  year: number;
  constructor(year: number) {
    this.year = year;
  }

  showYear() {
    console.log(this.year);
  }

  abstract turnOnEngine(): void;
}

interface IDrivable {
  fuel_type: string;
  drive(): void;
}

interface IFlyable {}

interface ISwimable {}

class Car extends Vehicle implements IDrivable, ISwimable, IFlyable {
  public make: string;
  public model: string;
  public fuel_type: string;

  constructor(year: number, make: string, model: string) {
    super(year);
    this.make = make;
    this.model = model;
    this.fuel_type = "petrol";
  }

  turnOnEngine(): void {
    console.log("turn key");
  }

  drive(): void {
    console.log("driving car");
  }

  beep(sound: string, volume: number = 10) {
    console.log(`the ${this.make} ${this.model} is ${sound} at ${volume} %`);
  }
}

class SportsCar extends Car {
  override turnOnEngine(): void {}
}

function printCar(c: Car) {
  console.log(`${c.make} ${c.model}`);
}

const car1 = new Car(2016, "toyota", "gr86");
printCar(car1);

// class Car2 {
//   make: string;
//   model: string;

//   constructor(make: string, model: string) {
//     this.make = make;
//     this.model = model;
//   }
// }

// const car2 = new Car2("nissan", "gtr");

// printCar(car2);
// printCar({ make: "porche", model: "918 spyder" });

// type test = {
//   width: number;
//   height: number;
// };

let t = {
  width: 10,
  height: 20,
  // depth: 30
};

// t.depth = 30;

// function subtract(a: number, b: number) {
//   console.log(a);
// }

// const result = null === undefined ? true : false

// const orderType: string = "pending";
// switch (orderType) {
//   case "pending":
//     console.log("pending");
//     break;
//   case "delivered":
//     console.log("delivered");
//     break;
//   case "returned":
//     console.log("returned");
// }

const testNumbers: Array<number | string> = [1, 2, 3, "eyad", "ahmed", "noha"];

const n = testNumbers.find((x) => x == 2) as number;

const testStrings: Array<string> = ["eyad", "ahmed", "mona"];

// testStrings.find()

// function findNumber(arr: number[], value: number): number {}
// function findString(arr: string[], value: string): string {}

function find<T>(arr: T[], value: T): T | undefined {
  return arr.find((x) => x === value);
}

type TestUser = { name: string; age: number };

const testUsers: TestUser[] = [
  { age: 10, name: "alaa" },
  { age: 20, name: "soha" },
];

const result = find(testNumbers, 10);
const result2 = find(testStrings, "eyad");
const result3 = find(testUsers, { name: "eyad", age: 25 });

const p = Promise.resolve(10);

type Response<T> = {
  message?: string;
  statusCode?: number;
  data: T;
};

const res1: Response<string> = {
  data: "done",
};

const res2: Response<TestUser> = {
  data: {
    name: "",
    age: 0,
  },
};

const res3: Response<number[]> = {
  data: [1, 2],
};

const s = "{name: 'eyad', age: 10}";

const obj = JSON.parse(s) as TestUser;

function getDataAny() {
  return {
    price: 10.99,
    quantity: 5,
  } as any;
}

function getDataUnknown() {
  return {
    price: 10.99,
    quantity: 5,
  } as unknown;
}

const dataAny = getDataAny();

dataAny();
dataAny + 5;
dataAny.split(2);
dataAny.name;

const dataUnknown = getDataUnknown();

// dataUnknown();

if (typeof dataUnknown == "number") {
  dataUnknown + 5;
}
// if (typeof dataUnknown == "object" && dataUnknown && "split" in dataUnknown) {
//   dataUnknown.split();
// }

if (
  typeof dataUnknown == "object" &&
  dataUnknown != null &&
  "name" in dataUnknown
) {
  dataUnknown.name;
}

if (Array.isArray(dataUnknown)) {
  dataUnknown;
}

let x: string | null = "";
if (x) {
  x;
}

type StudentGradeTuple = [string | number, number];

const userGrade: StudentGradeTuple = ["eyad", 20];

const studentname = userGrade[0];
const studentgrade = userGrade[1];

const gradesArray: StudentGradeTuple[] = [
  [10, 10],
  ["noha", 15],
  ["sara", 17],
];

type Product = {
  id: number;
  price: number;
  quantity: number | null;
  name: string | null;
  discountPrice: number;
};

// type CreateProduct = Omit<Product, "id" | "discountPrice">
type CreateProduct = Pick<Product, "name" | "price" | "quantity">;

type NoNull<T> = {
  [k in keyof T]: NonNullable<T[k]>;
};

type ProductNoNull = NoNull<Product>;

type UpdateProduct = Partial<CreateProduct>;

type RequiredProduct = Required<UpdateProduct>;

function createUser(name: string, age: number): TestUser {
  return {
    name: name,
    age: age,
  };
}

type Fn = typeof createUser;
type test = Capitalize<"eyad">;

type CreateUserParams = Parameters<typeof createUser>;
type CreateUserReturn = ReturnType<typeof createUser>;

const testObj: Record<string, unknown> = {
  egypt: "cairo",
  oman: "muscat",
  saudiArabia: "riyad",
  england: "london",
  turkey: "ankara",
};

const states = {
  done: 1,
  pending: 2,
  returned: 3,
}

testObj.china = "Beijing";

type testRecord = Record<string, unknown>;

const arr = [1, 2, 3]

for (const element of arr) {
  console.log(element);
}


function getRange(start:number, end:number) {
  return {
    start,
    end,
    *[Symbol.iterator]() {
      for (let i = this.start; i <= this.end; i++) {
        yield i;
      }
    },
  };
}

const range = getRange(1, 10)

for (const element of range) {
  
}