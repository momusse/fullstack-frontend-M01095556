<script setup>
import { ref, onMounted } from "vue";
import { getLessons } from "./api";

const lessons = ref([]);
const sortBy = ref("subject");

onMounted(async () => {
  lessons.value = await getLessons();
});

function sortLessons() {
  lessons.value.sort((a, b) => {
    if (sortBy.value === "subject") {
      return a.subject.localeCompare(b.subject);
    }

    if (sortBy.value === "location") {
      return a.location.localeCompare(b.location);
    }

    if (sortBy.value === "price") {
      return a.price - b.price;
    }

    if (sortBy.value === "spaces") {
      return a.spaces - b.spaces;
    }
  });
}
</script>

<template>
  <h1>After School Lessons</h1>

  <select v-model="sortBy" @change="sortLessons">
    <option value="subject">Subject</option>
    <option value="location">Location</option>
    <option value="price">Price</option>
    <option value="spaces">Spaces</option>
  </select>

  <div v-for="lesson in lessons" :key="lesson.id">
    <h2>{{ lesson.subject }}</h2>

    <p>Location: {{ lesson.location }}</p>

    <p>Price: £{{ lesson.price }}</p>

    <p>Spaces: {{ lesson.spaces }}</p>

    <hr />
  </div>
</template>
