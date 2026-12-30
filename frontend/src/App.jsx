
import { useEffect, useState } from "react";

function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/profile"
        );

        if (!response.ok) {
          throw new Error("Failed to retrieve profile");
        }

        const result = await response.json();

        setProfile(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return <h2>Loading Maya's profile...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Welcome to MayaCare</h1>

      <h2>Hello, {profile.name}!</h2>

      <p>Age: {profile.age}</p>
      <p>Occupation: {profile.occupation}</p>

      <h3>Health Conditions</h3>

      <ul>
        {profile.conditions.map((condition) => (
          <li key={condition}>{condition}</li>
        ))}
      </ul>

      <h3>Allergies</h3>

      {profile.allergies.map((allergy) => (
        <p key={allergy.name}>
          {allergy.name} — {allergy.reaction}
        </p>
      ))}

      <h3>Next Appointment</h3>
      <p>{profile.nextAppointment}</p>
    </main>
  );
}

export default App;
