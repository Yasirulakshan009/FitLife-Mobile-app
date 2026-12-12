# FitLife – Your Body. Your Nutrition. Your Progress.

FitLife is a cross-platform mobile application developed using **React Native Expo and TypeScript**. It helps users manage their nutrition, track daily food consumption, monitor water intake, receive AI-powered meal recommendations, and visualize their body progress.

The application provides personalized nutrition goals based on the user's personal details, activity level, and fitness goals.

---

## 📱 Application Overview

FitLife is designed to make nutrition tracking easier through an intuitive interface, personalized calculations, AI-powered food analysis, and real-time data synchronization.

### ✨ Main Features

#### 1. User Authentication
- User registration and login.
- Firebase Authentication.
- Persistent authentication using AsyncStorage.
- Forgot Password functionality.
- Change email and password.
- Account deletion.

#### 2. Personalized Nutrition Setup
- Collects age, gender, height, current weight, and target weight.
- Supports different activity levels and fitness goals.
- Calculates Basal Metabolic Rate (BMR).
- Calculates Total Daily Energy Expenditure (TDEE).
- Generates personalized daily calorie and macronutrient goals.
- Estimates daily water intake goals.

#### 3. Home Dashboard
- Displays daily calorie consumption and remaining calories.
- Tracks protein, carbohydrates, and fat.
- Displays daily water intake progress.
- Provides quick access to major application features.
- Shows personalized nutrition information.

#### 4. AI Food Scanner
- Captures food images using the device camera.
- Selects food images from the gallery.
- Uses AI to identify food items.
- Estimates nutritional information, including calories, protein, carbohydrates, and fats.
- Allows users to review scanned food information.

#### 5. Nutrition & Food Diary
- Records daily meals: Breakfast, Lunch, Snacks, and Dinner.
- Adds food items with quantities and nutritional values.
- Reads and updates saved meal information.
- Removes food items from meals.
- Tracks daily nutrition totals.
- Supports date-based nutrition tracking.

#### 6. AI Meal Recommendations
- Generates personalized meal recommendations.
- Considers daily calorie and protein goals.
- Considers already consumed calories and protein.
- Provides meal details, ingredients, nutritional values, and recommendation reasons.

#### 7. Water Tracking
- Calculates a recommended daily water goal.
- Records daily water consumption.
- Tracks remaining water intake.
- Synchronizes water intake with Firestore.

#### 8. 3D Body Avatar & Body Progress
- Includes male and female body avatar visuals.
- Displays body-related information.
- Provides a visual representation of the user's body progress.

#### 9. Profile & Account Management
- Displays personal information.
- Allows users to edit personal details.
- Allows users to update activity levels and fitness goals.
- Provides account security and management options.

---

## 🛠️ Technologies Used

| Category | Technology |
|---|---|
| Mobile Framework | React Native |
| Development Platform | Expo |
| Programming Language | TypeScript |
| Navigation | React Navigation |
| State Management | Redux Toolkit |
| State Integration | React Redux |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Local Persistence | AsyncStorage |
| AI Integration | Google Gemini API through Cloudflare Worker |
| Camera & Gallery | Expo Image Picker |
| UI Components | React Native |
| Icons | Lucide React Native, Phosphor React Native |
| Styling | StyleSheet, Expo Linear Gradient |
| Typography | Outfit Font |

---

## 🏗️ Project Structure

```text
FitLife-Mobile-app/
│
├── assets/
│   ├── icon.png
│   ├── splash-icon.png
│   └── ...
│
├── src/
│   │
│   ├── assets/
│   │   └── images/
│   │       ├── actions/
│   │       ├── meals/
│   │       ├── nutrition/
│   │       ├── nutrition-tips/
│   │       └── scanner-tips/
│   │
│   ├── components/
│   │   ├── buttons/
│   │   ├── cards/
│   │   ├── common/
│   │   └── inputs/
│   │
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   └── MainTabNavigator.tsx
│   │
│   ├── screens/
│   │   ├── auth/
│   │   ├── body/
│   │   ├── food-scanner/
│   │   ├── home/
│   │   ├── meal-ideas/
│   │   ├── nutrition/
│   │   ├── onboarding/
│   │   ├── profile/
│   │   └── welcome/
│   │
│   ├── services/
│   │   ├── ai/
│   │   │   ├── foodScannerService.ts
│   │   │   └── geminiService.ts
│   │   │
│   │   └── firebase/
│   │       ├── firebaseConfig.ts
│   │       ├── foodService.ts
│   │       ├── mealService.ts
│   │       └── dailyNutritionService.ts
│   │
│   ├── store/
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── nutritionSlice.ts
│   │   │   └── userSlice.ts
│   │   └── store.ts
│   │
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── spacing.ts
│   │   └── typography.ts
│   │
│   └── utils/
│       ├── bodyCalculator.ts
│       ├── nutritionCalculator.ts
│       └── preloadImages.ts
│
├── App.tsx
├── app.json
├── index.ts
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Expo CLI / Expo development tools
- Git
- Android Studio or an Android device (for Android testing)

### 1. Clone the Repository

```bash
git clone https://github.com/Yasirulakshan009/FitLife-Mobile-app.git
```

### 2. Navigate to the Project Directory

```bash
cd FitLife-Mobile-app
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

FitLife uses Firebase Authentication and Cloud Firestore.

1. Create a Firebase project.
2. Enable Email/Password authentication.
3. Create a Cloud Firestore database.
4. Configure the Firebase project settings.
5. Update the Firebase configuration in:

```text
src/services/firebase/firebaseConfig.ts
```

Use your own Firebase project configuration when setting up a separate instance.

### 5. Start the Application

```bash
npx expo start
```

To run on Android:

```bash
npx expo start --android
```

To run on iOS:

```bash
npx expo start --ios
```

You can also scan the Expo QR code using a compatible development environment.

---

## 🧠 AI Integration

FitLife integrates AI-powered services through a backend API hosted using Cloudflare Workers.

The AI integration supports:

- Food image recognition.
- Food nutrition estimation.
- Personalized meal recommendations.

The mobile application communicates with the AI service using HTTP requests.

**Note:** AI-generated nutrition values are estimates and may differ from actual nutritional values.

---

## 🔐 Data Persistence & Security

FitLife uses Firebase Authentication to authenticate users and Cloud Firestore to store application data.

User-related information is organized under individual user documents.

Example Firestore structure:

```text
users/
  {userId}/
    personalDetails
    nutritionGoals

    meals/
      {mealId}

    foods/
      {foodId}

    waterIntake/
      {date}

    bodyMeasurements/
      {recordId}
```

The application uses the authenticated user's UID to access their associated data.

---

## 🧩 State Management

FitLife uses **Redux Toolkit** for centralized application state management.

The Redux store contains three main slices:

- **authSlice:** Manages authentication status and user information.
- **userSlice:** Manages personal details and nutrition goals.
- **nutritionSlice:** Manages daily nutrition and water intake information.

React Redux provides access to the global state throughout the application.

---

## 📸 Application Screenshots

Screenshots will be added to the following directory:

```text
docs/
└── screenshots/
    ├── welcome.png
    ├── login.png
    ├── register.png
    ├── personal-setup.png
    ├── home-dashboard.png
    ├── food-scanner.png
    ├── nutrition-diary.png
    ├── ai-meal-ideas.png
    ├── body-progress.png
    └── profile.png
```

### Welcome Screen
![Welcome Screen](src/docs/welcome.png)

### Authentication
| Login | Register |
|---|---|
| ![Login](src/docs/login.png) | ![Register](src/docs/register.png)
### Personal Nutrition Setup
![Personal Setup](src/docs/personal-setup.png)

### Home Dashboard
![Home Dashboard](src/docs/home-dashboard.png)

### Food Scanner
![Food Scanner](src/docs/food-scanner.png)

### Nutrition & Food Diary
![Nutrition Diary](src/docs/nutrition-diary.png)

### AI Meal Recommendations
![AI Meal Ideas](src/docs/ai-meal-ideas.png)

### 3D Body Progress
![Body Progress](src/docs/body-progress.png)

### User Profile
![Profile](src/docs/profile.png)
---

## 📦 Android Build

An Android APK build can be generated using Expo Application Services (EAS).

Install EAS CLI:

```bash
npm install -g eas-cli
```

Log in:

```bash
eas login
```

Configure EAS Build:

```bash
eas build:configure
```

For an installable APK, configure an Android preview profile in `eas.json`:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

Generate the Android APK:

```bash
eas build --platform android --profile preview
```

After the build is completed, download the APK and install it on an Android device for testing.

The APK can be added to the repository under:

```text
builds/FitLife.apk
```

## 📦 Android APK Download

[Download / View FitLife Android Build](https://expo.dev/accounts/yasirulakshan_009/projects/FitLife/builds/c7a8f69f-c829-43ad-8c42-3247fde8d605)

---

## 👨‍💻 Developer

**Project:** FitLife – Your Body. Your Nutrition. Your Progress.

**Course:** Graduate Diploma in Software Engineering

**Module:** ITS 2127 – Advanced Mobile Developer

**Development Framework:** React Native Expo

**GitHub Repository:**  
https://github.com/Yasirulakshan009/FitLife-Mobile-app

---

## 📄 License

This project is licensed under the MIT License.
