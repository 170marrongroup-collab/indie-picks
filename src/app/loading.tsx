export default function Loading() {
  return (
    <main className="wrap page">
      <div className="skeletonBlock" />
      <div className="videoGrid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeletonCard" />
        ))}
      </div>
    </main>
  );
}
