package com.posapp.dto;

import lombok.Data;
import java.util.List;

@Data
public class SplitCartRequest {
    private Long sourceCartId;
    private List<SplitCartItem> items;

    @Data
    public static class SplitCartItem {
        private Long cartItemId;
        private Integer quantity; // Quantity to move to the new cart
    }
}
