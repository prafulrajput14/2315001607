class MinHeap {
  constructor() {
    this.heap = [];
  }

  getParentIndex(index) {
    return Math.floor((index - 1) / 2);
  }

  getLeftIndex(index) {
    return index * 2 + 1;
  }

  getRightIndex(index) {
    return index * 2 + 2;
  }

  swap(i, j) {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }

  insert(item) {
    this.heap.push(item);
    this.heapifyUp();
  }

  heapifyUp() {
    let index = this.heap.length - 1;

    while (
      index > 0 &&
      this.heap[index].score < this.heap[this.getParentIndex(index)].score
    ) {
      const parentIndex = this.getParentIndex(index);
      this.swap(index, parentIndex);
      index = parentIndex;
    }
  }

  removeMin() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);

    return min;
  }

  heapifyDown(index) {
    let smallest = index;
    const left = this.getLeftIndex(index);
    const right = this.getRightIndex(index);

    if (left < this.heap.length && this.heap[left].score < this.heap[smallest].score) {
      smallest = left;
    }

    if (right < this.heap.length && this.heap[right].score < this.heap[smallest].score) {
      smallest = right;
    }

    if (smallest !== index) {
      this.swap(index, smallest);
      this.heapifyDown(smallest);
    }
  }

  peek() {
    return this.heap[0];
  }

  size() {
    return this.heap.length;
  }

  toArray() {
    return this.heap;
  }
}

function getTypeWeight(type) {
  if (type === "Placement") return 3;
  if (type === "Result") return 2;
  return 1;
}

function getPriorityScore(notification) {
  const typeWeight = getTypeWeight(notification.type);
  const timeValue = new Date(notification.createdAt).getTime();

  return typeWeight * 10000000000000 + timeValue;
}

function getTopPriorityNotifications(notifications) {
  const heap = new MinHeap();

  for (const notification of notifications) {
    if (notification.isRead) {
      continue;
    }

    const item = {
      ...notification,
      score: getPriorityScore(notification)
    };

    if (heap.size() < 10) {
      heap.insert(item);
    } else if (item.score > heap.peek().score) {
      heap.removeMin();
      heap.insert(item);
    }
  }

  return heap
    .toArray()
    .sort((a, b) => b.score - a.score)
    .map(({ score, ...notification }) => notification);
}

module.exports = {
  getTopPriorityNotifications
};