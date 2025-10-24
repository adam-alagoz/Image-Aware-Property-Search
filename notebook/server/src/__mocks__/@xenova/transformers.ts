export const pipeline = jest.fn().mockImplementation(() => {
  return async (imageUrl: string) => [
    { generated_text: `mock caption for ${imageUrl}` },
  ];
});
