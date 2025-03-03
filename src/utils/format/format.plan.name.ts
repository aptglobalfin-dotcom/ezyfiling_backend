export function formatPlanName(input) {
  // Replace underscores with spaces
  const withSpaces = input.replace(/_/g, ' ');

  // Convert to Pascal Case
  const pascalCase = withSpaces
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return pascalCase;
}
