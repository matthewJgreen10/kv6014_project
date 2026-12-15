class User:
    def __init__(self,supabase,email):
        self.supabase =supabase
        details = self.retrieve_details(email)
        self.id = details["User_id"]
        self.name = details["name"]
        self.email = details["email"]
        self.score = details["score"]
    def retrieve_details(self,email):
        try:
            response = (
                self.supabase.table("User").select("*").eq("email",email).execute())
            return response.data[0]
        except Exception as error:  # database down, table missing, etc.
            print(f"could not read from Supabase: {error}")
    def __str__(self):
        return f"id: {self.id}, name: {self.name}, email: {self.email}"
