module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        targets: {
          browsers: [">0.2%", "not dead", "not ie 11", "not op_mini all"],
        },
        modules: false,
      },
    ],
    ["@babel/preset-react", { runtime: "automatic" }],
  ],
};
