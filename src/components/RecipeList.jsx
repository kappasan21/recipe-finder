import RecipeContext from '../RecipeContext.jsx';
import { useContext } from 'react';
import '../css/RecipeList.css';



export default function RecipeList() {
  const { recipeList, handleBackToCategoriesClick, handleMealRecipeClick } = useContext(RecipeContext);

  console.log("RecipeList recipeList: ", recipeList);

  return (
    <div id="recipe-list-container">
      <h3>Search Result by Category</h3>
      {/* Replace ul tag to div tag since ul tag makes indent on left side!!! */}
      <div id="recipe-card-container">
        {recipeList ? recipeList.map((recipe, id) => (
          // TODO: 
          // 1. Clickable to display recipe details
          // 2. Get recipe details by searching keyword search with meal name
          <li id="recipe-intro" key={id} onClick={() => handleMealRecipeClick(recipe.strMeal)}>
            <p>{recipe.idMeal}</p>
            <h4>{recipe.strMeal}</h4>
            <img src={recipe.strMealThumb} alt="recipe.strMeal" />
          </li>
        )) : <li>No recipes found</li>}
      </div>

      <button id="back-recipe-category-btn" onClick={handleBackToCategoriesClick}>Back To Categories</button>
    </div>
  );
}