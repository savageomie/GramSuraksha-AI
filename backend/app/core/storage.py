import json
import os

class KYCStorage:
    def __init__(self, filename="data.json"):
        self.filename = filename
        # Profiles: { "user_id": KYCProfile }
        self._profiles = {}
        # Users: { "user_id": UserDict }
        self._users = {}
        # Phone to ID: { "phone": "user_id" }
        self._phone_index = {}
        # Sessions are ephemeral (not saved to file)
        self._sessions = {}
        
        self.load_data()

    def load_data(self):
        if os.path.exists(self.filename):
            try:
                with open(self.filename, 'r') as f:
                    data = json.load(f)
                    self._profiles = data.get("profiles", {})
                    self._users = data.get("users", {})
                    self._phone_index = data.get("phone_index", {})
                    print(f"📁 [STORAGE] Loaded data from {self.filename}")
            except Exception as e:
                print(f"⚠️ [STORAGE] Error loading data: {e}")

    def save_data(self):
        try:
            with open(self.filename, 'w') as f:
                json.dump({
                    "profiles": self._profiles,
                    "users": self._users,
                    "phone_index": self._phone_index
                }, f, indent=4)
        except Exception as e:
            print(f"⚠️ [STORAGE] Error saving data: {e}")

    def save_profile(self, user_id: str, profile_data: dict):
        self._profiles[user_id] = profile_data
        self.save_data()
        print(f"💾 [STORAGE] Saved profile for {user_id}")

    def get_profile(self, user_id: str) -> dict:
        return self._profiles.get(user_id)
        
    def save_user(self, user: dict):
        u_id = user["id"]
        self._users[u_id] = user
        self._phone_index[user["phone"]] = u_id
        self.save_data()
        print(f"👤 [STORAGE] Saved User: {user['phone']}")
        
    def get_user_by_phone(self, phone: str) -> dict:
        user_id = self._phone_index.get(phone)
        if user_id:
            return self._users.get(user_id)
        return None
        
    def get_user(self, user_id: str) -> dict:
        return self._users.get(user_id)
        
    def save_session(self, token: str, user_id: str):
        self._sessions[token] = user_id
        
    def get_user_from_token(self, token: str) -> str:
        return self._sessions.get(token)

    def exists(self, user_id: str) -> bool:
        return user_id in self._profiles

# Singleton instance
storage = KYCStorage()

