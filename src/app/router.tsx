import { createBrowserRouter } from "react-router";
import AppLayout from "../layouts/AppLayout";
import OrdersLayout from "../layouts/OrdersLayout";
import Dashboard from "../features/dashboard/Dashboard";
import Home from "../features/Home/Home";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "orders",
        element: <OrdersLayout />,
        children: [
          {
            index: true,
            element: <Dashboard />,
          },
        ],
      },
    ],
  },
]);
