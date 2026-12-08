<script setup>
import { ref, computed, onMounted } from "vue";
import { getLessons } from "./api";

const lessons = ref([]);
const cart = ref([]);
const showCart = ref(false);
const sortBy = ref("subject");
const sortOrder = ref("asc");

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
  };
  return icons[subject] || "fa-solid fa-graduation-cap";
}

function addToCart(lesson) {
  if (lesson.spaces > 0) {
    lesson.spaces--;
    cart.value.push({
      cartItemId: Date.now() + Math.random(),
      id: lesson.id,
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
  const originalLesson = lessons.value.find((lesson) => lesson.id === removedItem.id);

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

function checkout() {
  if (!canCheckout.value) return;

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

    <div v-for="lesson in sortedLessons" :key="lesson.id">
      <h2>
        <i :class="getLessonIcon(lesson.subject)" style="margin-right: 8px;"></i>
        {{ lesson.subject }}
      </h2>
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