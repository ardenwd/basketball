import pandas as pd

# File paths
file1 = "points.csv"  # your first CSV
file2 = "of.csv"  # your second CSV
output_file = "combined.csv"  # output CSV

# Read both CSVs
df1 = pd.read_csv(file1)
df2 = pd.read_csv(file2)

# Combine them side by side
combined = pd.concat([df1, df2], axis=1)

# Save to a new file
combined.to_csv(output_file, index=False)

print(f"✅ Combined file saved as '{output_file}'")
