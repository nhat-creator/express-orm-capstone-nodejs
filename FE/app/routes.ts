import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  layout("routes/_layout.tsx", [
    index("routes/landing.tsx"),
    route("app", "routes/app.tsx"),
    route("board", "routes/board.tsx"),
    route("my-images", "routes/my-images.tsx"),
  ]),
  route("login", "routes/login.tsx"),
  route("signup", "routes/signup.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
