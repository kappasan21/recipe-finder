import { useContext } from 'react';
import RecipeContext from '../RecipeContext.jsx';
import '../css/SearchResult.css';



export default function SearchResult() {
  const { mealList, } = useContext(RecipeContext);



  return (
    <div id="search-result-section">
      <h3>Search Result</h3>

      <div id="searched-recipe-container">
        {mealList.map((meal, id) => {
          console.log("Recipe Instructions: ", meal.strInstructions);
          return (
            <div key={id} id="searched-recipe">
              <h2>{meal.strMeal}</h2>
              <img id="recipe-image" src={meal.strMealThumb} alt={meal.strMeal} />
              <p id="recipe-lbl">Recipe/Instructions:</p>
              {/* <pre-wrap id="recipe-instructions">{meal.strInstructions}</pre-wrap> */}
              <div id="recipe-instructions">{meal.strInstructions}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}