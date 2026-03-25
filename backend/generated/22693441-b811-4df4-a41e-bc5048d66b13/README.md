# CropCare

## Overview
CropCare is a web application designed to help farmers monitor the health of their crops while providing real-time market price updates for their produce. This app is tailored for individual farmers and agricultural experts who aim to maximize their crop yield through detailed health analytics and timely market insights. What sets CropCare apart is its focus on providing actionable data through an intuitive interface, ensuring farmers can make informed decisions to enhance productivity and profitability.

## Target Audience
- **Primary**: Individual farmers managing their fields, focusing on optimizing crop health and yield through advanced monitoring tools.
- **Secondary**: Agricultural experts and consultants who advise farmers and require reliable data on crop conditions and market trends.

## Core Features

### 1. Crop Health Monitoring
- **What it does**: Provides detailed analytics and insights into crop conditions using various parameters such as soil moisture, temperature, and pest activity. Farmers can input data manually or integrate with IoT devices for automated data collection.
- **User benefit**: Empowers farmers to take proactive measures to maintain optimal crop health.

### 2. Real-time Market Prices
- **What it does**: Displays current market prices for various crops, allowing farmers to stay updated on market trends and make informed selling decisions.
- **User benefit**: Helps farmers optimize their sales strategy to maximize profits.

### 3. Alerts & Notifications
- **What it does**: Sends timely alerts and notifications based on crop health metrics and market price changes. This feature ensures farmers are informed of any critical changes that may require immediate attention.
- **User benefit**: Keeps farmers aware of urgent issues, minimizing potential losses.

### 4. Historical Data Analysis
- **What it does**: Allows users to view and analyze historical data related to crop health and market prices. This feature supports trend analysis and informed decision-making.

## Project Structure

- **Frontend**: Built with React and Vite, styled with TailwindCSS for a modern, responsive UI.
  - `src/main.jsx`: React entry point.
  - `src/App.jsx`: Root component with router.
  - `src/pages`: Contains all the page components like Home, Dashboard, CropDetails, and MarketPrices.
  - `src/components`: Reusable components like Header, CropHealthSummary, MarketPrices, Alerts, and Layout.
  - `src/index.css`: Global styles including Tailwind imports.

- **Backend**: Developed using FastAPI to handle API requests and data processing.
  - `backend/server.py`: Contains the FastAPI server setup and route definitions.
  - `backend/requirements.txt`: Lists Python dependencies for the backend.

## Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/cropcare.git
   cd cropcare
   ```

2. **Frontend Setup**:
   - Navigate to the project root directory and install the dependencies:
     ```bash
     npm install
     ```
   - Start the development server:
     ```bash
     npm run dev
     ```

3. **Backend Setup**:
   - Navigate to the `backend` directory and create a virtual environment:
     ```bash
     python -m venv venv
     source venv/bin/activate  # On Windows use `venv\Scripts\activate`
     ```
   - Install the Python dependencies:
     ```bash
     pip install -r requirements.txt
     ```
   - Run the FastAPI server:
     ```bash
     uvicorn server:app --reload
     ```

## Usage

- Access the application by navigating to `http://localhost:3000` in your web browser.
- Use the dashboard to monitor crop health, check real-time market prices, and receive alerts.

## Contributing

We welcome contributions to CropCare! Please fork the repository and submit a pull request with your proposed changes.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more details.

## Contact

For more information, please contact [your-email@example.com].