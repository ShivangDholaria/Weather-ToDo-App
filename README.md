# Todo & Weather App

A clean and minimal todo list application combined with weather information, built with React, TypeScript, Vite, and Tailwind CSS.

## Features

### Todo Management
- ✅ Add new tasks with text input
- ✅ Mark tasks as complete/incomplete
- ✅ Delete tasks
- ✅ Filter tasks (All, Active, Completed)
- ✅ Auto-sort: incomplete tasks first, then completed
- ✅ LocalStorage persistence

### Weather Integration
- 🌤️ Current weather display for user's location
- �️ **City search functionality** - Search weather for any city worldwide
- �🌡️ Temperature in Celsius
- 📍 City name and weather description
- 🔒 User permission request for location access
- 🔄 **Change location** option to switch between different cities
- ⚠️ Error handling for API failures and location issues

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast development and building
- **Tailwind CSS** - Utility-first styling
- **OpenWeatherMap API** - Weather data

## Setup Instructions

1. Clone the repo or download it as a zip and open it the editor of your choice. Open the terminal within it

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   ```
   
   Edit the `.env` file and add your OpenWeatherMap API key:
   ```env
   VITE_OPENWEATHER_API_KEY=your_actual_api_key_here
   ```

3. **Get OpenWeatherMap API Key:**
   - Visit [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Generate an API key
   - Add it to your `.env` file

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

## Usage

1. **Adding Tasks:** Type in the input field and press Enter or click "Add"
2. **Managing Tasks:** Check/uncheck to mark complete, click "Delete" to remove
3. **Filtering:** Use "All", "Active", or "Completed" buttons to filter tasks
4. **Weather Options:**
   - **Use Location:** Click "Use My Location" to get weather for your current location
   - **Search by City:** Click "Search by City" to find weather for any city worldwide
   - **Change Location:** Click the "Change" button in the weather display to search for a different city
   - **Skip Weather:** Choose to skip weather information entirely

## Project Structure

```
src/
├── components/
│   ├── TodoList.tsx      # Individual todo item 
│   └── Weather.tsx       # Weather display component
├── types.ts              # TypeScript type 
├── App.tsx              # Main application component
├── main.tsx             # Application entry point
└── index.css            # Tailwind CSS imports
```

## Data Persistence

Todo items are automatically saved to and loaded from browser localStorage, ensuring your tasks persist between sessions.

## Error Handling

- Weather API failures show user-friendly error messages
- Location permission denials are handled gracefully
- LocalStorage errors are logged to console without breaking functionality

## Tradeoffs Considered

### Architecture & Performance
- **Client-side focus**: Since this is a small application, everything is kept on the client-side only. For real-world applications, a separate backend and proper architecture would be implemented for scalability and security.

### Data Storage
- **LocalStorage vs Database**: A database could be considered if scaled up for multiple users. For this single-user application, persistent localStorage is more than sufficient and provides instant access without network dependencies.

### Application Structure
- **Unified vs Modular**: Combined ToDo and Weather features into a single application since the requirements were straightforward. This can be easily separated into independent modules if needed for larger applications.

### Error Handling
- **Distributed vs Centralized**: Currently using component-level error handling for simplicity. A more centralized error handling system with error boundaries would be better for larger applications to provide consistent user experience and easier maintenance.
