class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.mp = new Map();

    this.head = new Node(-1, -1);
    this.tail = new Node(-1, -1);

    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key) {
    if (!this.mp.has(key)) return -1;

    const node = this.mp.get(key);
    this._delete(node);
    this._insert(node); // move to MRU
    return node.value;
  }

  put(key, value) {
    let evicted = null;

    if (this.mp.has(key)) {
      const node = this.mp.get(key);
      node.value = value;
      this._delete(node);
      this._insert(node); // move to MRU
    } else {
      if (this.mp.size === this.capacity) {
        evicted = this.tail.prev; // LRU
        this.mp.delete(evicted.key);
        this._delete(evicted);
      }
      const node = new Node(key, value);
      this._insert(node); // insert at MRU
      this.mp.set(key, node);
    }
    return evicted;
  }

  _insert(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  _delete(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  getState() {
    let res = [];
    let cur = this.head.next;
    while (cur !== this.tail) {
      res.push(cur);
      cur = cur.next;
    }
    return res;
  }
}

/* -------- UI LOGIC -------- */

let cache = new LRUCache(3);

function setCapacity() {
  const cap = Number(capacityInput.value);
  cache = new LRUCache(cap);
  status.innerText = `Capacity set to ${cap}. Cache cleared.`;
  commentBox.innerText = "";
  render();
}

function resetCache() {
  cache = new LRUCache(cache.capacity);
  status.innerText = "Cache reset.";
  commentBox.innerText = "";
  render();
}

function putCache() {
  const key = keyInput.value;
  const value = valueInput.value;

  if (key === "" || value === "") {
    status.innerText = "PUT failed";
    commentBox.innerText = "PUT needs both key and value.";
    return;
  }

  const existed = cache.mp.has(key);
  const evicted = cache.put(key, value);

  if (existed) {
    status.innerText = "Cache HIT (PUT)";
    commentBox.innerText =
      `Key ${key} already existed. Value updated and moved to MRU.`;
  } else if (evicted) {
    status.innerText = "Cache MISS (Eviction)";
    commentBox.innerText =
      `Cache was full. LRU key ${evicted.key} was evicted. New key ${key} inserted at MRU.`;
  } else {
    status.innerText = "Cache MISS (Insert)";
    commentBox.innerText =
      `Key ${key} inserted at MRU. Cache size increased.`;
  }

  render();
}

function getCache() {
  const key = keyInput.value;

  if (key === "") {
    status.innerText = "GET failed";
    commentBox.innerText = "GET requires only a key.";
    return;
  }

  const val = cache.get(key);

  if (val === -1) {
    status.innerText = "Cache MISS";
    commentBox.innerText =
      `Key ${key} not found. Cache order unchanged.`;
  } else {
    status.innerText = "Cache HIT";
    commentBox.innerText =
      `Key ${key} accessed and moved to MRU.`;
  }

  render();
}

function render() {
  cacheContainer.innerHTML = "";

  const state = cache.getState().reverse(); // <-- IMPORTANT FIX

  state.forEach(node => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <div class="key">Key: ${node.key}</div>
      <div class="value">Val: ${node.value}</div>
    `;
    cacheContainer.appendChild(div);
  });
}

