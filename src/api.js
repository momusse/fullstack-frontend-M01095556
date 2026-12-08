export async function testServer() {
  try {
    const response = await fetch("https://fullstack-backend-m01095556.onrender.com/");
    const data = await response.text();
    return data;
  } catch (error) {
    return "Error connecting to server";
  }
}

export async function getMessage() {
  try {
    const response = await fetch("https://fullstack-backend-m01095556.onrender.com/api/message");
    const data = await response.json();
    return data.msg;
  } catch (error) {
    return "Error fetching message";
  }
}

export async function getLessons() {
  const response = await fetch(
    "https://fullstack-backend-m01095556.onrender.com/api/lessons"
  );

  return response.json();
}