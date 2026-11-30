from app.database.client import supabase

response = supabase.table("teachers").select("*").execute()

print("Supabase connected successfully!")

print(response.data)
