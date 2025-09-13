import { useEffect, useContext, } from 'react';
import RecipeContext from '../RecipeContext.jsx';
import RecipeCategories from './RecipeCategories.jsx';
import RecipeList from './RecipeList.jsx';
import '../css/MainComponent.css';
import SearchResult from './SearchResult.jsx';




export default function MainComponent() {
  const { userInput, fetchCategoryList, recipeList, mealList, handleMealSearchByNameClick, handleUserInputChange, handleKeywordClear } = useContext(RecipeContext);

  // Load category list 
  useEffect(() => {
    fetchCategoryList();
  }, []);



  return (
    <div id="main-component-body">
      <header>
        <h1>Recipe Search</h1>
      </header>

      {/* Keyword search section */}
      <div id="search-section">
        <h2>Keyword Search</h2>
        <p>Please Enter the keyword to search:</p>

        <form id="search-form" onSubmit={handleMealSearchByNameClick}>
          {/* <p>Please enter your favorite recipe name:</p> */}
          <input type="text" id="search-bar" name="userInput" value={userInput} onChange={handleUserInputChange} placeholder="Enter a keyword to search meals..." />
          <button id="search-button">Search</button>
          <button id="clear-keyword-btn" onClick={handleKeywordClear}>Clear</button>
        </form>

        {mealList.length != 0 ? <SearchResult /> : ""}
      </div>


      {/* Category search section */}
      <div id="category-search-section">
        <h2>Category Search</h2>
        {/* Initially, display category to choose, and search result is displayed once category is chosen */}
        {recipeList.length === 0 ? <RecipeCategories /> : <RecipeList />}
      </div>
    </div>
  );
};