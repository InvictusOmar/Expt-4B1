const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const PORT = 8000;
const BASE_URL = "https://www.thecocktaildb.com/api/json/v1/1";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

function parseIngredients(drink) {
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const ingredient = drink[`strIngredient${i}`];
    const measure = drink[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        name: ingredient.trim(),
        measure: measure ? measure.trim() : "to taste",
      });
    }
  }
  return ingredients;
}

app.get("/", async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/random.php`);
    const drink = response.data.drinks[0];
    const ingredients = parseIngredients(drink);
    res.render("index", { drink, ingredients, query: "", error: null });
  } catch (err) {
    res.render("index", { drink: null, ingredients: [], query: "", error: "Could not fetch cocktail." });
  }
});

app.get("/search", async (req, res) => {
  const query = req.query.q || "";
  if (!query.trim()) return res.redirect("/");
  try {
    const response = await axios.get(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`);
    const drinks = response.data.drinks || [];
    res.render("search", { drinks, query, error: drinks.length === 0 ? "No results found." : null });
  } catch (err) {
    res.render("search", { drinks: [], query, error: "Search failed." });
  }
});

app.get("/cocktail/:id", async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/lookup.php?i=${req.params.id}`);
    const drink = response.data.drinks?.[0];
    if (!drink) return res.redirect("/");
    const ingredients = parseIngredients(drink);
    res.render("index", { drink, ingredients, query: "", error: null });
  } catch (err) {
    res.redirect("/");
  }
});

app.get("/filter", async (req, res) => {
  const { value } = req.query;
  if (!value) return res.redirect("/");
  try {
    const response = await axios.get(`${BASE_URL}/filter.php?a=${encodeURIComponent(value)}`);
    const drinks = response.data.drinks || [];
    const label = value === "Non_Alcoholic" ? "Non Alcoholic" : value;
    res.render("search", { drinks, query: label, error: drinks.length === 0 ? "No results." : null });
  } catch (err) {
    res.render("search", { drinks: [], query: value, error: "Filter failed." });
  }
});

app.listen(PORT, () => {
  console.log(`Running at http://localhost:${PORT}`);
});
