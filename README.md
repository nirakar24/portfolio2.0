# Personal Portfolio 2.0

A modern, responsive personal portfolio website built with React, TypeScript, and Tailwind CSS. Features a clean design, dark mode support, and smooth animations.

## Features

- 🎨 Modern UI with Tailwind CSS
- 🌓 Dark/Light mode toggle
- ⚡ Fast page loads with Vite
- 📱 Fully responsive design
- 🔥 Contact form with EmailJS (no backend needed)
- 💻 Project showcase
- 📄 Downloadable resume
- ✨ Smooth animations and transitions

## Tech Stack

- React
- TypeScript
- Tailwind CSS
- Vite
- EmailJS
- Framer Motion
- Shadcn/ui

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/nirakar24/portfolio2.0.git
cd portfolio2.0
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add your EmailJS credentials:
```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

4. Start the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── data/        # resume.ts, projects.ts, skills.ts: edit these
│   └── public/
└── theme.json           # primary color, radius, light/dark
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

Nirakar Jena 