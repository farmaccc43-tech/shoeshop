import { getProductsList } from "./get-products.js";
import { db } from "./firebase-config.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

document.addEventListener("DOMContentLoaded", async () => {

  const productsContainer = document.querySelector(".product-list");
  const searchInput = document.querySelector("#searchInput");

  // lấy toàn bộ sản phẩm
  const snapshot = await getDocs(collection(db, "products"));

  let products = [];

  snapshot.forEach((doc) => {
    products.push({
      id: doc.id,
      ...doc.data()
    });
  });

  // hàm hiển thị sản phẩm
  function renderProducts(productList) {

    let html = "";

    productList.forEach((product) => {

      const formattedPrice = new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(product.price);

      html += `
        <div class="product-item col-md-3 col-6">
          <div class="content p-2">
            <img src="${product.imageUrl}" 
                 alt="${product.name}" 
                 class="img-fluid rounded">

            <div class="text p-2">
              <div class="d-flex justify-content-between flex-column align-items-center">
                <h5 class="mb-2 text-uppercase">
                  ${product.name}
                </h5>

                <p class="mb-3">
                  Giá :
                  <span class="fs-6 fw-semibold text-danger">
                    ${formattedPrice}
                  </span>
                </p>
              </div>

              <button type="button" class="btn btn-primary mt-2 w-100">
                Mua ngay
              </button>
            </div>
          </div>
        </div>
      `;
    });

    productsContainer.innerHTML = html;
  }

  // hiển thị ban đầu
  renderProducts(products);

  // tìm kiếm realtime
  searchInput.addEventListener("keyup", () => {

    const keyword = searchInput.value.toLowerCase();

    const filteredProducts = products.filter((product) =>
      product.name.toLowerCase().includes(keyword)
    );

    renderProducts(filteredProducts);
  });

});