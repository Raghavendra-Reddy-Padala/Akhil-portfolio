import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/firebase-config")({
  server: {
    handlers: {
      GET: async () => {
        const apiKey = process.env.GOOGLE_API_KEY?.trim();
        if (!apiKey) return new Response("Missing GOOGLE_API_KEY", { status: 500 });
        return Response.json({
          apiKey,
          authDomain: "akhilportfolio-4f052.firebaseapp.com",
          projectId: "akhilportfolio-4f052",
          storageBucket: "akhilportfolio-4f052.firebasestorage.app",
          messagingSenderId: "856668641958",
          appId: "1:856668641958:web:281c0462460e38c94a7267",
        });
      },
    },
  },
});
