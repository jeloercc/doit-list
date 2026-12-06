# Do It List

Do It List is a simple task management application built with React and Vite. It helps users organize their daily tasks and track their progress.

I developed this project as part of the Code the Dream React course, adding new features and improving the application throughout the lessons.

## Features

- Log in and log out.
- Create and edit tasks.
- Mark tasks as completed.
- Search tasks by title.
- Sort tasks and filter them by status.
- View task statistics on the profile page.
- Navigate between pages.
- Input validation and clear error messages.
- Responsive design for mobile, tablet, and desktop.

## Live Demo

[View Do It List](https://doit-list-pearl.vercel.app)

## Technologies

- React
- JavaScript
- Vite
- React Router
- CSS Modules
- ESLint
- REST API

## Screenshots

### Desktop

![Desktop view](./screenshots/desktop.png)

### Mobile

![Mobile view](./screenshots/mobile.png)

## Getting Started

### Prerequisites

- Node.js and npm
- Git
- Access to the Code the Dream backend API

### Installation

1. Clone the repository:

```bash
git clone https://github.com/jeloercc/doit-list.git
```

2. Open the project folder:

```bash
cd doit-list
```

3. Install the dependencies:

```bash
npm install
```

4. Configure the local environment variables required by the Vite proxy to connect to the backend API.

### Running the Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server. |
| `npm run build` | Builds the application for production. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint` | Checks the code with ESLint. |

## Design Decisions

I chose CSS Modules to keep styles organized and avoid conflicts between components. I used a consistent color palette, readable text, and reusable components to keep the application simple and easy to use.

The layout adapts to different screen sizes. Buttons and inputs have visual states to help users interact with the application. Input validation and clear error messages help prevent invalid submissions and avoid exposing internal error details.

## Future Improvements

- Add the option to delete tasks.
- Add dark mode.
- Add task priorities and due dates.
- Add automated tests.

## License

This project is licensed under the MIT License.

## Author

Julian Martinez – [GitHub](https://github.com/jeloercc)