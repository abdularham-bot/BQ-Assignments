const form = document.getElementById("bmi-form");
const weightInput = document.getElementById("weight");
const heightInput = document.getElementById("height");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");
const valueEl = document.getElementById("bmi-value");
const categoryEl = document.getElementById("bmi-category");
const adviceEl = document.getElementById("advice");
const resetBtn = document.getElementById("reset");
const unitButtons = document.querySelectorAll(".unit");

let weightUnit = "kg";

function showError(message, badInputs) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  resultEl.hidden = true;
  badInputs.forEach((el) => el.classList.add("invalid"));
}

function clearError() {
  errorEl.hidden = true;
  weightInput.classList.remove("invalid");
  heightInput.classList.remove("invalid");
}

function getCategory(bmi) {
  if (bmi < 18.5) return { name: "Underweight", css: "underweight", tip: "Consider eating more nutritious, balanced meals." };
  if (bmi < 25) return { name: "Normal", css: "normal", tip: "Great! Keep up your healthy habits." };
  if (bmi < 30) return { name: "Overweight", css: "overweight", tip: "Choose healthier foods and stay more physically active." };
  return { name: "Obese", css: "obese", tip: "Consider talking to a doctor about a healthy plan." };
}

function calculate(event) {
  event.preventDefault();
  clearError();

  const weightRaw = weightInput.value.trim();
  const heightRaw = heightInput.value.trim();
  let weight = parseFloat(weightRaw);
  const heightCm = parseFloat(heightRaw);

  if (weightRaw === "" || heightRaw === "") {
    const empty = [];
    if (weightRaw === "") empty.push(weightInput);
    if (heightRaw === "") empty.push(heightInput);
    return showError("Please fill in both weight and height.", empty);
  }

  const bad = [];
  if (isNaN(weight) || weight <= 0) bad.push(weightInput);
  if (isNaN(heightCm) || heightCm <= 0) bad.push(heightInput);
  if (bad.length) {
    return showError("Weight and height must be numbers greater than zero.", bad);
  }

  if (weightUnit === "lbs") weight = weight * 0.45359237;

  const heightM = heightCm / 100;
  const bmi = weight / (heightM * heightM);
  const category = getCategory(parseFloat(bmi.toFixed(1)));

  valueEl.textContent = bmi.toFixed(1);
  categoryEl.textContent = category.name;
  adviceEl.textContent = category.tip;
  resultEl.className = "result " + category.css;
  resultEl.hidden = false;
}

function reset() {
  form.reset();
  clearError();
  resultEl.hidden = true;
}

unitButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    weightUnit = btn.dataset.unit;
    unitButtons.forEach((b) => b.classList.toggle("active", b === btn));
    weightInput.placeholder = weightUnit === "kg" ? "e.g. 70" : "e.g. 154";
    if (weightInput.value) weightInput.value = "";
    clearError();
    resultEl.hidden = true;
  });
});

form.addEventListener("submit", calculate);
resetBtn.addEventListener("click", reset);
