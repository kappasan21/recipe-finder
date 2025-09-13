import RecipeContext from '../RecipeContext.jsx';
import { useContext } from 'react';
import '../css/RecipeCategories.css';



export default function RecipeCategories() {
  const { categoryList, handleCategoryButtonClick, } = useContext(RecipeContext);



  return (
    <div id="recipe-category-section">
      <h3>Recipe Categories</h3>
      <p>Please choose one of the categories below:</p>

      <div id="recipe-category-container">
        {categoryList.map((category, id) => {
          return (
            <div key={id} id="recipe-category">
              <h2>{category.strCategory}</h2>
              <img src={category.strCategoryThumb} alt={category.strCategory} />
              <p id="recipe-category-description">{category.strCategoryDescription}</p>
              <button
                name="category"
                value={category.strCategory}
                onClick={() => handleCategoryButtonClick(category.strCategory)}
              >Select</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}