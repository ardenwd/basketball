import csv

input_file = "nba_year_salary.csv"
output_file = "nba_year_salaries.csv"

with open(input_file, "r", newline="", encoding="utf-8") as f_in:
    reader = csv.reader(f_in)
    rows = list(reader)

# Remove first character in the second column for each row (skip header if needed)
for i, row in enumerate(rows):
    if i == 0:
        continue  # skip header, remove this line if header also needs change
    if len(row) > 1 and row[1]:  # make sure column exists and not empty
        row[1] = row[1][1:]

with open(output_file, "w", newline="", encoding="utf-8") as f_out:
    writer = csv.writer(f_out)
    writer.writerows(rows)

print(f"Updated CSV written to {output_file}")
