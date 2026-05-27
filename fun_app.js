// A simple Conway's Game of Life simulation
class GameOfLife {
  constructor(rows = 20, cols = 40) {
    this.rows = rows;
    this.cols = cols;
    this.grid = this.createGrid();
    this.randomize();
  }

  createGrid() {
    return Array.from({ length: this.rows }, () =>
      Array.from({ length: this.cols }, () => 0)
    );
  }

  randomize() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.grid[r][c] = Math.random() > 0.7 ? 1 : 0;
      }
    }
  }

  countNeighbors(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = (row + dr + this.rows) % this.rows;
        const c = (col + dc + this.cols) % this.cols;
        count += this.grid[r][c];
      }
    }
    return count;
  }

  tick() {
    const next = this.createGrid();
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const neighbors = this.countNeighbors(r, c);
        if (this.grid[r][c] === 1) {
          next[r][c] = neighbors === 2 || neighbors === 3 ? 1 : 0;
        } else {
          next[r][c] = neighbors === 3 ? 1 : 0;
        }
      }
    }
    this.grid = next;
  }

  render() {
    const display = this.grid
      .map(row => row.map(cell => (cell ? "█" : " ")).join(""))
      .join("\n");
    return display;
  }

  run(generations = 10) {
    for (let gen = 0; gen < generations; gen++) {
      console.log(`\n--- Generation ${gen + 1} ---`);
      console.log(this.render());
      this.tick();
    }
  }
}

// Run it
const game = new GameOfLife(15, 30);
game.run(5);
