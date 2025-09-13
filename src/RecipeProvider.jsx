import { useState } from 'react';
import RecipeContext from './RecipeContext.jsx';
import axios from 'axios';


// URLs
const RECIPE_LIST_BY_CATEGORY = "https://www.themealdb.com/api/json/v1/1/filter.php?c=";
const CATEGORY_LIST = "https://www.themealdb.com/api/json/v1/1/categories.php";
const MEAL_SEARCH_BY_NAME = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
// Filter by Category
// www.themealdb.com/api/json/v1/1/filter.php?c=Seafood
// Search meal by name
// www.themealdb.com/api/json/v1/1/search.php?s=Arrabiata



export default function RecipeProvider({ children }) {
  // Actually not recipe list but meal list for category search
  const [recipeList, setRecipeList] = useState([]);
  // List for categories
  const [categoryList, setCategoryList] = useState([]);
  // Selected category
  const [category, setCategory] = useState('');
  // List for Keyword Search
  const [mealList, setMealList] = useState([]);
  // User input for search
  const [userInput, setUserInput] = useState('');



  // Fetch category list from the API
  function fetchCategoryList() {
    axios.get(CATEGORY_LIST)
      .then(response => {
        console.log("Fetched data: ", response.data);
        console.log("Fetched recipe category list: ", response.data.categories);
        setCategoryList(response.data.categories);
      })
      .catch(error => {
        console.error("Error fetching category list: ", error);
      });
  };



  // Fetch recipe list by category from the API and return the data
  function fetchRecipeListByCategory(category) {
    console.log(category);
    return axios.get(RECIPE_LIST_BY_CATEGORY + category)
      .then(response => {
        console.log("Fetched data: ", response.data);
        console.log("Fetched recipe list: ", response.data.meals);
        // setRecipeList(response.data.details);
        return response.data.meals;
      })
      .catch(error => {
        console.error("Error fetching recipe list: ", error);
        return false;
      });
  };



  // Search meals by name
  function fetchMealsByName(keyword) {
    console.log("Keyword in fetchMealsByName: ", keyword);
    return axios.get(MEAL_SEARCH_BY_NAME + keyword)
      .then(response => {
        console.log("Fetched data: ", response.data);
        console.log("Fetched meal list: ", response.data.meals);
        return response.data.meals;
      })
      .catch(error => {
        console.error("Error fetching meal list: ", error);
        return false;
      })
  }



  // Validate input and return data, and provide returned list only when it is valid
  async function GetCategoryRecipe(category) {
    if (category === "") {
      console.log("No category selected!!!");
      return;
    }

    try {
      const result = await fetchRecipeListByCategory(category);
      console.log("result in GetCategoryRecipe: ", result);

      if (result === undefined) {
        setRecipeList([]);  // Meal List?
      } else {
        setRecipeList(result); // Meal LIst? The returned list is actually not recipe but meal list...
      }
    } catch (error) {
      console.error("Error fetching category recipe: ", error);
    }
  };



  // Get user input for Search meal by name
  function handleUserInputChange(e) {
    console.log("User input: ", e.target.value);
    setUserInput(e.target.value);
  }



  // Validate input and return date, and set data only if it is valid
  async function GetMealByName(keyword) {
    if (keyword === '') {
      console.log("No keyword entered!!!");
      return;
    }

    try {
      const result = await fetchMealsByName(keyword);
      console.log("result in GetMealByName: ", result);

      if (result === null) {
        console.log("No meals found for the keyword: ", keyword);
        setMealList([]);
      } else {
        console.log("Meals found of the keyword: ", keyword);
        setMealList(result);
      }
    } catch (err) {
      console.error("Error fetching meals for the keyword: ", err);
      setMealList([]);
    }
  };



  // Handle category button click
  function handleCategoryButtonClick(category) {
    console.log("Chosen category: ", category);
    setCategory(category); // For what???? No need this anymore? => Check
    GetCategoryRecipe(category);
  };



  // Handle meal search by name
  function handleMealSearchByNameClick(e) { // Not click but Submit in this case
    e.preventDefault();
    GetMealByName(userInput);
    setUserInput(''); // Clear the search input
  };



  // Handle back to category button
  function handleBackToCategoriesClick(e) {
    e.preventDefault();
    setRecipeList([]);
  };



  // Clear keyword 
  function handleKeywordClear(e) {
    e.preventDefault();
    setUserInput(''); // Clear User Input
    setMealList([]); // Clear Keyword Search Result
    setRecipeList([]); // Clear Category Search Result
    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };


  // Display recipe by clicking the meal item by searching the meal name with Search by name
  function handleMealRecipeClick(mealName) {
    // Set user input as mealName to display
    setUserInput(mealName);
    // Search and get the recipe by name
    GetMealByName(mealName);
    // Scroll to recipe details
    window.scrollTo({
      top: 300,
      behavior: 'smooth',
    });
  };



  // Data to share within children
  let recipeData = {
    category,
    recipeList,
    categoryList,
    userInput,
    mealList,
    setRecipeList,
    setCategoryList,
    fetchRecipeListByCategory,
    fetchCategoryList,  // Need this?
    GetCategoryRecipe,  // Need this?
    handleCategoryButtonClick,
    handleMealSearchByNameClick,
    handleBackToCategoriesClick,
    handleUserInputChange,
    handleKeywordClear,
    handleMealRecipeClick,
  };




  return (
    <RecipeContext.Provider value={recipeData}>
      {children}
    </RecipeContext.Provider>
  );
};