# AI Smart Whiteboard Generator

Transform your ideas into interactive whiteboard diagrams using AI. This Next.js application uses OpenAI's GPT to generate structured diagrams from natural language descriptions.

## Features

- **Natural Language Input**: Describe your process or diagram in plain English
- **AI-Powered Generation**: Uses OpenAI GPT to create structured diagram widgets
- **Interactive Canvas**: HTML5 Canvas renderer with multiple widget types
- **Swimlane Layout**: Automatic organization by roles/departments
- **Responsive Design**: Works on desktop and mobile devices
- **Multiple Widget Types**: Circles, rectangles, diamonds, sticky notes, text, and image placeholders

## Widget Types

- **Circle**: Start/end points in processes
- **Rectangle**: Process steps and activities
- **Diamond**: Decision points and branching
- **Sticky Note**: Comments and annotations
- **Text**: Labels and descriptions
- **Image**: Visual elements and placeholders

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-whiteboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local and add your OpenAI API key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Enter Description**: Type a natural language description of your diagram (e.g., "employee onboarding process")
2. **Generate**: Click the "Generate Whiteboard" button
3. **View Results**: The AI will create a structured diagram with appropriate widgets and connections
4. **Reset**: Use the "Generate New" button to create a different diagram

## Example Descriptions

- "Employee onboarding process with HR, IT, and Manager roles"
- "Customer support ticket workflow"
- "Software development lifecycle from planning to deployment"
- "University student registration process"
- "Product launch approval workflow"

## Technical Stack

- **Framework**: Next.js 15 with TypeScript
- **Styling**: TailwindCSS + ShadCN/ui components
- **AI Integration**: OpenAI GPT-3.5-turbo API
- **Canvas**: HTML5 Canvas for diagram rendering
- **Layout**: Automatic swimlane positioning and vertical flow

## Project Structure

```
src/
├── app/
│   ├── api/generate/     # OpenAI API integration
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # App layout
│   └── page.tsx          # Main page
├── components/
│   ├── ui/              # ShadCN/ui components
│   ├── DiagramInput.tsx # Input form component
│   └── WhiteboardCanvas.tsx # Canvas renderer
├── lib/
│   └── utils.ts         # Utility functions
└── types/
    └── widget.ts        # Type definitions
```

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details