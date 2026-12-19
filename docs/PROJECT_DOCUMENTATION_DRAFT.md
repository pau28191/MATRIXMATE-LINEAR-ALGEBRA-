# MATRIXMATE
## Interactive Matrix Calculator with an AI-Powered Math Companion

**Course:** MATH 018 — Long Examination 2: Linear Algebra Programming Project  
**Program:** [Insert program / section]  
**Group members:** [Insert complete names of all members]  
**Instructor:** [Insert instructor's name]  
**Date:** [Insert submission date]

> Replace the bracketed details, add genuine screenshots from the running project, and export this document as PDF before submission. Do not present placeholder text as completed project evidence.

## 1. Introduction

MatrixMate is a web-based educational calculator designed to help students perform and understand common matrix operations in Linear Algebra. It accepts user-defined matrices, validates whether an operation is mathematically allowed, computes the result, and presents the related formula and a short explanation of the method. It also includes a formula reference, a calculation history, theme and sound preferences, and an optional AI Math Companion for additional explanations.

The matrix calculator is the primary function of the application. Its mathematical computations run in the browser and do not rely on the AI service or an internet connection.

## 2. Objectives

1. Develop a functional matrix calculator supporting addition, subtraction, multiplication, transpose, determinant, and inverse.
2. Apply appropriate algorithms and dimension checks to produce mathematically valid results for matrices up to 5 × 5.
3. Present inputs, outputs, formulas, and computational methods through an understandable web interface.
4. Provide reference materials and calculation history to support student learning.
5. Integrate an optional AI tutor through a secure backend endpoint without exposing provider credentials in frontend code.

## 3. Mathematical Concepts

### 3.1 Matrix addition

Two matrices can be added when they have the same dimensions. Each entry in the result is the sum of the corresponding entries:

`cᵢⱼ = aᵢⱼ + bᵢⱼ`.

### 3.2 Matrix subtraction

Two matrices can be subtracted when they have the same dimensions. Each entry in the result is the difference between the corresponding entries:

`cᵢⱼ = aᵢⱼ − bᵢⱼ`.

### 3.3 Matrix multiplication

For A with dimensions m × n and B with dimensions n × p, the product AB is defined and has dimensions m × p. Each result entry is the dot product of a row of A and a column of B:

`cᵢⱼ = Σₖ aᵢₖbₖⱼ`.

### 3.4 Matrix transpose

The transpose exchanges the rows and columns of a matrix. If A has dimensions m × n, Aᵀ has dimensions n × m.

### 3.5 Determinant

The determinant is a scalar value defined for a square matrix. For a 2 × 2 matrix:

`A = [[a, b], [c, d]]`, so `det(A) = ad − bc`.

MatrixMate computes determinants of larger square matrices using Gaussian elimination with partial pivoting. Row swaps are accounted for when determining the sign of the determinant.

### 3.6 Matrix inverse

The inverse A⁻¹ satisfies `AA⁻¹ = I`, where I is the identity matrix. A matrix must be square and have a nonzero determinant to have an inverse. MatrixMate uses Gauss–Jordan elimination on the augmented matrix `[A | I]`. If the left side is reduced to I, the right side is A⁻¹. A singular matrix is reported as having no inverse.

## 4. Methodology

1. The user selects an operation and matrix dimensions.
2. The application generates the required input cells.
3. The user enters numeric values. The program checks that every cell contains a finite number.
4. The program validates the dimensions required by the selected operation.
5. The matrix operation is performed by JavaScript algorithms in the browser.
6. The result panel displays the original matrix or matrices, operation, formula, result, and method summary.
7. The calculation is stored in browser `localStorage` for the history section.
8. When a user submits a question to Mati, the frontend sends recent chat messages to `/api/chat`. The serverless function validates the request and contacts the configured AI provider using a private environment variable. The matrix calculator itself does not rely on this endpoint.

## 5. Program Demonstration

Insert real screenshots from the completed application:

- **Figure 1:** Main MatrixMate workspace and calculator.
- **Figure 2:** Matrix input panels and dimension selectors.
- **Figure 3:** An operation result showing the original matrices, formula, and result.
- **Figure 4:** Formula reference and calculation history.
- **Figure 5:** Mati chat interface, including a real response from the configured AI service.
- **Figure 6:** Dark mode and mobile-responsive layout.

## 6. Sample Computations

### Sample 1 — Addition

Given:

`A = [[1, 2], [3, 4]]`  
`B = [[5, 6], [7, 8]]`

Add corresponding entries:

`A + B = [[1+5, 2+6], [3+7, 4+8]]`

Therefore:

`A + B = [[6, 8], [10, 12]]`.

### Sample 2 — Determinant and inverse

Given:

`A = [[1, 2], [3, 4]]`

The determinant is:

`det(A) = (1)(4) − (2)(3) = 4 − 6 = −2`.

Since the determinant is not zero, the matrix has an inverse. For a 2 × 2 matrix:

`A⁻¹ = (1 / (ad − bc)) [[d, −b], [−c, a]]`.

Substituting the values:

`A⁻¹ = (1 / −2) [[4, −2], [−3, 1]]`

Therefore:

`A⁻¹ = [[−2, 1], [1.5, −0.5]]`.

## 7. Conclusion

MatrixMate translates common Linear Algebra operations into a functional web application. It demonstrates how matrix dimensions determine whether operations are valid, how algorithms can compute matrix results, and how an interface can present formulas and methods to support understanding. The application also separates local mathematical computation from optional online AI assistance, so the calculator remains usable when the AI service is unavailable.

## 8. References

- MATH 018. *Long Examination 2: Linear Algebra Programming Project* (course project instructions supplied by the instructor).
- OpenAI. *API Platform Overview and Responses API examples.* https://platform.openai.com/overview
- Vercel. *Vercel Functions Documentation.* https://vercel.com/docs/functions
- [Add any additional programming references or external resources actually used by the group.]
