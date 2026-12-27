# UniDesk Student Resource & Course Portal

UniDesk helps students find books through Open Library, save resources as enrolled courses, and organize study notes by course.

| Project link | Placeholder |
| --- | --- |
| Live demo | `<LIVE_DEMO_URL>` |
| GitHub repository | `<GITHUB_URL>` |

## Main features

- **Explore** up to 24 resources per subject across computer science, mathematics, physics, biology, history, and literature. Search the loaded results by title or author.
- **View course details** including the cover, author, publication year, description, and topics when available.
- **Manage enrollment** from a resource card, the details page, or the dashboard.
- **Personalize the dashboard** by editing your name, program, and semester.
- **Organize study notes** with a title, date, and course tag. Use General for notes that span multiple courses.

Your profile, enrollments, and notes are saved in the current browser’s local storage. They persist across refreshes but do not sync between devices. Clearing site data removes them.

## Tech stack

| Technology | Role |
| --- | --- |
| React | Reusable components and controlled forms |
| Vite | Local development server and production builds |
| React Router | Explore (`/`), course details (`/course/:id`), and dashboard (`/dashboard`) |
| React Context API | Shared student data, course catalog, and actions |
| Bootstrap | Responsive layouts, navigation, cards, and forms |
| Open Library API | Subject catalogs, work descriptions, and book covers |

## Getting started

Install Git and Node.js with npm. Vite requires Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or newer. An internet connection is required to fetch live resources.

### 1. Clone the repository

Replace `<GITHUB_URL>` with the repository’s HTTPS clone URL. The command creates a local folder named `unidesk`.

```sh
git clone "<GITHUB_URL>" unidesk
cd unidesk
```

### 2. Install dependencies

```sh
npm install
```

### 3. Run locally

```sh
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`. Press `Ctrl+C` to stop the server.

### 4. Build for production

```sh
npm run build
```

Vite writes the production files to `dist/`. Run `npm run preview` to check the build locally.

## Folder structure

```text
unidesk/
├── public/                  Static files
├── src/
│   ├── assets/              Project assets
│   ├── components/
│   │   ├── CourseCard.jsx
│   │   ├── Footer.jsx
│   │   └── Navbar.jsx
│   ├── context/
│   │   └── StudentContext.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── CourseDetails.jsx
│   │   └── Dashboard.jsx
│   ├── App.jsx              Shared layout and routes
│   ├── main.jsx             Application entry point
│   ├── App.css
│   └── index.css
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Screenshots

| Page | Screenshot placeholder |
| --- | --- |
| Explore | `<EXPLORE_SCREENSHOT>` |
| Course details | `<COURSE_DETAILS_SCREENSHOT>` |
| Dashboard | `<DASHBOARD_SCREENSHOT>` |
