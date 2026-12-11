<script setup>
import { ref, computed, onMounted } from "vue";
import { API_URL, getLessons, searchLessons, createOrder, updateLessonSpaces } from "./api";

const lessons = ref([]);
const cart = ref([]);
const showCart = ref(false);
const sortBy = ref("subject");
const sortOrder = ref("asc");
const searchQuery = ref("");

async function handleSearch() {
  if (searchQuery.value.trim() === "") {
    lessons.value = await getLessons();
  } else {
    lessons.value = await searchLessons(searchQuery.value);
  }
}

const customerName = ref("");
const customerPhone = ref("");
const orderMessage = ref("");

onMounted(async () => {
  lessons.value = await getLessons();
});

const sortedLessons = computed(() => {
  return [...lessons.value].sort((a, b) => {
    let result = 0;

    if (sortBy.value === "subject") {
      result = a.subject.localeCompare(b.subject);
    } else if (sortBy.value === "location") {
      result = a.location.localeCompare(b.location);
    } else if (sortBy.value === "price") {
      result = a.price - b.price;
    } else if (sortBy.value === "spaces") {
      result = a.spaces - b.spaces;
    }

    return sortOrder.value === "asc" ? result : -result;
  });
});

function getLessonIcon(subject) {
  const icons = {
    Maths: "fa-solid fa-calculator",
    English: "fa-solid fa-book",
    Science: "fa-solid fa-flask",
    History: "fa-solid fa-landmark",
    Art: "fa-solid fa-palette",
    Music: "fa-solid fa-music",
    Coding: "fa-solid fa-code",
    French: "fa-solid fa-language",
    Drama: "fa-solid fa-masks-theater",
    PE: "fa-solid fa-person-running",
  };
  return icons[subject] || "fa-solid fa-graduation-cap";
}

function addToCart(lesson) {
  if (lesson.spaces > 0) {
    lesson.spaces--;
    cart.value.push({
      cartItemId: Date.now() + Math.random(),
      _id: lesson._id,
      subject: lesson.subject,
      location: lesson.location,
      price: lesson.price,
    });
  }
}

function toggleCart() {
  showCart.value = !showCart.value;
  orderMessage.value = "";
}

function removeFromCart(index) {
  const removedItem = cart.value[index];
  const originalLesson = lessons.value.find((lesson) => lesson._id === removedItem._id);

  if (originalLesson) {
    originalLesson.spaces++;
  }

  cart.value.splice(index, 1);
}

const isNameValid = computed(() => {
  return /^[A-Za-z\s]+$/.test(customerName.value.trim());
});

const isPhoneValid = computed(() => {
  return /^[0-9]+$/.test(customerPhone.value.trim());
});

const canCheckout = computed(() => {
  return isNameValid.value && isPhoneValid.value && cart.value.length > 0;
});

async function checkout() {
  if (!canCheckout.value) return;

  // Build order object for POST /orders
  const orderData = {
    name: customerName.value.trim(),
    phone: customerPhone.value.trim(),
    lessonIDs: cart.value.map((item) => item._id),
    spaces: cart.value.length,
  };

  await createOrder(orderData);

  // Update remaining spaces in MongoDB for each unique lesson in the cart
  const uniqueIds = [...new Set(cart.value.map((item) => item._id))];
  for (const id of uniqueIds) {
    const lesson = lessons.value.find((l) => l._id === id);
    if (lesson) {
      await updateLessonSpaces(lesson._id, lesson.spaces);
    }
  }

  orderMessage.value = "Order submitted successfully!";
  cart.value = [];
  customerName.value = "";
  customerPhone.value = "";
}
</script>

<template>
  <header style="display: flex; justify-content: space-between; align-items: center;">
    <h1>After School Lessons</h1>
    <button
      v-on:click="toggleCart"
      :disabled="cart.length === 0 && !showCart"
    >
      <i class="fa-solid fa-cart-shopping"></i>
      {{ showCart ? "Back to Lessons" : `Cart (${cart.length})` }}
    </button>
  </header>

  <hr />

  <!-- LESSONS VIEW -->
  <div v-if="!showCart">
    <div style="margin-bottom: 12px;">
  <label for="search-input">Search: </label>
  <input
    id="search-input"
    v-model="searchQuery"
    v-on:input="handleSearch"
    type="text"
    placeholder="Search subject, location, price..."
    />
    </div>

    <div style="margin-bottom: 16px;">
      <label for="sort-by">Sort by: </label>
      <select id="sort-by" v-model="sortBy">
        <option value="subject">Subject</option>
        <option value="location">Location</option>
        <option value="price">Price</option>
        <option value="spaces">Spaces</option>
      </select>

      <label for="sort-order" style="margin-left: 12px;">Order: </label>
      <select id="sort-order" v-model="sortOrder">
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
    </div>

    <div v-for="lesson in sortedLessons" :key="lesson._id">
      <h2>
        <i :class="getLessonIcon(lesson.subject)" style="margin-right: 8px;"></i>
        {{ lesson.subject }}
      </h2>
      <img
        :src="`${API_URL}/images/${lesson.image}`"
        :alt="lesson.subject"
        width="40"
        height="40"
      />
      <p>Location: {{ lesson.location }}</p>
      <p>Price: £{{ lesson.price }}</p>
      <p>Spaces: {{ lesson.spaces }}</p>

      <button v-on:click="addToCart(lesson)" :disabled="lesson.spaces === 0">
        {{ lesson.spaces === 0 ? "Out of Stock" : "Add to Cart" }}
      </button>
      <hr />
    </div>
  </div>

  <!-- SHOPPING CART & CHECKOUT VIEW -->
  <div v-else>
    <h2>Shopping Cart</h2>

    <p v-if="orderMessage" style="color: green; font-weight: bold;">
      {{ orderMessage }}
    </p>

    <p v-if="cart.length === 0 && !orderMessage">Your cart is empty.</p>

    <div v-for="(item, index) in cart" :key="item.cartItemId">
      <h3>{{ item.subject }}</h3>
      <p>Location: {{ item.location }}</p>
      <p>Price: £{{ item.price }}</p>
      <button v-on:click="removeFromCart(index)">Remove</button>
      <hr />
    </div>

    <h3>Checkout</h3>
    <div>
      <p>
        <label>Name: </label>
        <input v-model="customerName" type="text" placeholder="Letters only" />
      </p>
      <p>
        <label>Phone: </label>
        <input v-model="customerPhone" type="text" placeholder="Numbers only" />
      </p>
      <button v-on:click="checkout" :disabled="!canCheckout">
        Checkout
      </button>
    </div>
  </div>
</template>