# User Dashboard Application

A production-ready Angular application implementing a User Dashboard with lazy loading, RxJS state management, and Chart.js visualization.

## Features

- **User Dashboard**: Displays a dynamic table of users with Name, Email, and Role columns
- **Pie Chart**: Chart.js visualization showing role distribution (Admin, Editor, Viewer)
- **Lazy Loading**: Both UserFormComponent and Chart.js are lazy-loaded for optimal performance
- **RxJS State Management**: Uses BehaviorSubject for reactive state management
- **Form Validation**: Complete form validation with visual feedback
- **Real-time Updates**: Table and chart update automatically when new users are added

## Tech Stack

- Angular 19+
- Chart.js (lazy-loaded)
- RxJS
- SCSS
- Standalone Components

## Project Structure

```
src/app/
├── components/
│   ├── user-dashboard/        # Main dashboard component
│   │   ├── user-dashboard.ts
│   │   ├── user-dashboard.html
│   │   └── user-dashboard.scss
│   └── user-form/             # Lazy-loaded form modal
│       └── user-form.ts
├── services/
│   └── user.ts                # UserService with BehaviorSubject
├── models/
│   └── user.ts                # User and UserRole types
└── app.ts                     # Root component
```

## Design Theme

- **Primary Colors**: #383838 (text), #1c4980 (primary)
- **Button/Input Height**: 48px
- **Chart Colors**: #1c4980, #4a7ab8, #8bb3e8

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
ng serve

# Build for production
ng build --configuration production
```

The application will be available at `http://localhost:4200`

## Implementation Details

### Lazy Loading

- **Chart.js**: Loaded dynamically when the dashboard initializes
- **UserFormComponent**: Loaded on-demand when "Add User" button is clicked

### State Management

Uses RxJS BehaviorSubject in UserService:
- `users$`: Observable stream of all users
- `addUser()`: Adds new user and emits updated list
- `getRoleDistribution()`: Calculates role counts for chart

### Form Validation

- **Name**: Required, minimum 2 characters
- **Email**: Required, valid email format
- **Role**: Required selection from dropdown

## Build Output

The production build generates these chunks:
- Main chunk: ~90KB
- Chart.js (lazy): ~205KB
- UserForm (lazy): ~45KB
