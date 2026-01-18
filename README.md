# Welcome to CampusMatrix!

Hey there! Welcome to your new all-in-one university hub, built with Next.js and Firebase. Think of this as your digital command center for keeping track of your academic life.

To get started and explore what you can do, check out the main page at `src/app/page.tsx`.

## ⚙️ Configuring Firebase

Before you can run the app, you need to connect it to your own Firebase project. Don't worry, it's pretty straightforward!

1.  **Create a Firebase Project:** If you don't have one already, go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  **Add a Web App:** In your project's dashboard, click the web icon (`</>`) to add a new web app. Give it a nickname (like "CampusMatrix") and register the app.
3.  **Get Your Config:** After registering, Firebase will show you a `firebaseConfig` object. Copy this object.
4.  **Update Your Code:** Open the `src/firebase/config.ts` file in this project and replace the placeholder content with the `firebaseConfig` object you just copied.
5.  **Enable Authentication:** In the Firebase Console, go to the "Authentication" section, click "Get started", and enable the "Email/Password" sign-in provider.
6.  **Create a Firestore Database:** Go to the "Firestore Database" section, click "Create database", and start in **test mode**. This will let you get started quickly. You can secure it later.
7.  **Upload Security Rules:** Go to the Firestore "Rules" tab and copy the contents of `firestore.rules` from this project into the editor and publish. Then go to the Storage "Rules" tab and do the same with `storage.rules`.

## 🚀 Launching Your App

Getting your CampusMatrix app running is as easy as cramming for an exam... just kidding, it's much easier! Just follow these steps.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine. You can check by running `node -v` in your terminal.

### Step 1: Install Dependencies

First things first, you need to get all the project's packages installed. It's like gathering your textbooks for the semester. Open your terminal in the project folder and run:

```bash
npm install
```

This will download and install everything the app needs to run.

### Step 2: Start the AI Services

This app uses some cool AI features to help you out. You'll need to run these services in a separate terminal window. This is like your study buddy who's always ready to help.

```bash
npm run genkit:watch
```

This command starts the AI "brain" of your app and will automatically restart if you make changes to the AI flows.

### Step 3: Launch the Main App

Now for the main event! In another terminal window, run the following command to start your Next.js application:

```bash
npm run dev
```

This will fire up the main application. You'll see a message in the terminal telling you that the server has started.

### Step 4: Open in Your Browser

You're all set! Open your favorite web browser and head to the following address:

[http://localhost:9002](http://localhost:9002)

And that's it! You should see your CampusMatrix app live and ready to go. Happy studying!
