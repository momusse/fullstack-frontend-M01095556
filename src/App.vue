<script setup>
import { ref, computed, onMounted } from "vue";
import { getLessons } from "./api";

const lessons = ref([]);
const sortBy = ref("subject");
const sortOrder = ref("asc");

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
</script>

<template>
  <h1>After School Lessons</h1>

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
    <hr />
  </div>
</template>