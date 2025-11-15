export const admin_path = "/quan-tri"

export const ROUTERS = {
  USER: {
    HOME: "/",
    PROFILE: "/profile",
    PRODUCTS: "/products/:id",
    PRODUCT: "/products/detail/:id",
    SHOPPING_CART: "/cart",
    CHECKOUT: "/thanh-toan",
  },
  ADMIN: {
    LOGIN: `${admin_path}/dang-nhap`,
    SIGNUP: `${admin_path}/dang-ky`,
    DASHBOARD: `${admin_path}/dashboard`,
    PRODUCTS: `${admin_path}/products`,
    CHANGE_PASSWORD: `${admin_path}/change-password`,
    FORGOT_PASSWORD: `${admin_path}/forgot-password`,
    ORDER: `${admin_path}/orders`,
    CART: `${admin_path}/cart`,
    CATEGORY: `${admin_path}/categories`,
    USER: `${admin_path}/users`,

  }
};
