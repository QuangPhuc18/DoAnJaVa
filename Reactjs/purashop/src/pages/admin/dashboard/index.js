import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { ROUTERS } from "utils/router";
import "./style.scss";

const managementPages = [
  {
    title: "Quản lý Sản phẩm",
    text: "Thêm mới, chỉnh sửa và xóa các sản phẩm.",
    link: ROUTERS.ADMIN.PRODUCTS,
  },
  {
    title: "Quản lý Danh mục",
    text: "Tổ chức và quản lý các danh mục sản phẩm.",
    link: ROUTERS.ADMIN.CATEGORY,
  },
  {
    title: "Quản lý Đơn hàng",
    text: "Xem, theo dõi và xử lý các đơn đặt hàng.",
    link: ROUTERS.ADMIN.ORDER,
  },
  {
    title: "Quản lý Người dùng",
    text: "Xem và quản lý tài khoản người dùng.",
    link: ROUTERS.ADMIN.USER,
  },
  {
    title: "Quản lý Giỏ hàng",
    text: "Xem các giỏ hàng đang chờ xử lý.",
    link: ROUTERS.ADMIN.CART,
  },
];

const AdminDashboard = () => {
  return (
    <Container className="admin-dashboard-page">
      <h2 className="my-4 admin-title">Trang quản trị (Admin Dashboard)</h2>

      <Row>
        {managementPages.map((page, index) => (
          <Col sm={12} md={6} lg={4} key={index} className="mb-4">
            <Card className="admin-card shadow-sm h-100">
              <Card.Body>
                <Card.Title>{page.title}</Card.Title>
                <Card.Text>{page.text}</Card.Text>
                <Button as={Link} to={page.link} variant="primary">
                  Đi đến
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default AdminDashboard;
