import "./globals.css";

export const metadata = {
  title: "MeetingMind — итоги встреч",
  description: "Превратите заметки встречи в понятное резюме и список задач."
};

export default function RootLayout({ children }) {
  return <html lang="ru"><body>{children}</body></html>;
}