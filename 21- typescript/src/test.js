function getRange(start, end) {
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

const range = getRange(1, 10);

for (const element of range) {
  console.log(element);
}
