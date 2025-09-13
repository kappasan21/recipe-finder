// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
import './css/App.css'
import MainComponent from './components/MainComponent.jsx';
import RecipeProvider from './RecipeProvider.jsx';



function App() {
  // const [count, setCount] = useState(0);

  return (
    <div>
      <RecipeProvider>
        <MainComponent />
      </RecipeProvider>
    </div>
  )
}

export default App
