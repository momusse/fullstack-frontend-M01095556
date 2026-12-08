export const API_URL = "https://fullstack-backend-m01095556.onrender.com";

export async function getLessons() {
  const response = await fetch(`${API_URL}/lessons`);
  return await response.json();
}

export async function createOrder(orderData) {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderData),
  });
  return await response.json();
}

export async function updateLessonSpaces(lessonId, newSpaces) {
  const response = await fetch(`${API_URL}/lessons/${lessonId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ spaces: newSpaces }),
  });
  return await response.json();
}