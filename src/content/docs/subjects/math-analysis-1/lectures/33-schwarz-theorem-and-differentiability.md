---
title: "Лекция 33. Теорема Шварца и дифференцируемость функции нескольких переменных"
description: "Подробный конспект по математическому анализу (стр. 241–250)."
status: AI-draft
source: "Лекции по Математическому анализу (1 курс, 2022), стр. 241–250"
sidebar:
    order: 33
---

Лекция 39

## 167. Производные высших порядков

Пусть $n = 2$, функция $z = f(x, y)$ определена в $O((x_0, y_0))$. Пусть во всех точках $(x, y) \in O((x_0, y_0))$ существуют $\underbrace{f'_x(x, y)}_{f_1(x, y)}, \underbrace{f'_y(x, y)}_{f_2(x, y)}$. Пусть $f_1$ и $f_2$ имеют частные производные в этой окрестности $\Rightarrow$ это вторые производные функции $f$. Таким образом, определены:
$$f''_{xx} = (f'_x)'_x, \quad f''_{xy} = (f'_x)'_y, \quad f''_{yx} = (f'_y)'_x, \quad f''_{yy} = (f'_y)'_y.$$

Обозначения:
$$f''_{xx} = \frac{\partial^2 f}{\partial x^2}(x, y), \quad f''_{xy} = \frac{\partial^2 f}{\partial y \partial x}(x, y), \quad f''_{yx} = \frac{\partial^2 f}{\partial x \partial y}(x, y), \quad f''_{yy} = \frac{\partial^2 f}{\partial y^2}(x, y).$$

Если эти функции имеют частные производные, то получаем частные производные третьего порядка $f^{(3)}$ для исходной функции.

Аналогично определяются производные любого порядка для функции $n$ переменных:
$$\forall n \quad f(x_1, \dots, x_n) \quad f''_{x_j x_k} = \frac{\partial^2 f}{\partial x_k \partial x_j}(x_1, \dots, x_n), \quad j, k = \overline{1, n}.$$

:::tip[Пример]
$u = x y^2 z^3$
$$u'_x = y^2 z^3, \quad u''_{xz} = 3 y^2 z^2$$
$$u'_z = 3 x y^2 z^2, \quad u''_{zx} = 3 y^2 z^2$$
Имеем: $u''_{xz} = u''_{zx}$ (отметим это).
:::

В общем случае при некотором дополнительном условии такие производные совпадают.
- $\frac{\partial^2 f}{\partial x^2}$ — вторая производная по одной переменной,
- $\frac{\partial^2 f}{\partial x \partial y}$ — смешанная производная.

---

## 168. Теорема Шварца

:::note[Теорема Шварца (о равенстве смешанных производных)]
Пусть функция $f(x, y)$ определена в $O((x_0, y_0))$. Пусть существуют $f'_x, f'_y, f''_{xy}, f''_{yx}$ в $O((x_0, y_0))$ и $f''_{xy}, f''_{yx}$ непрерывны в $O((x_0, y_0))$. Тогда $f''_{xy}(x_0, y_0) = f''_{yx}(x_0, y_0)$.
:::

> В 2022/23 уч. году доказательство разбирается самостоятельно (по желанию).

### Следствие 1
Рассмотрим производные более высоких порядков. Например, пусть $f$ определена в $O((x_0, y_0))$ и имеет производные третьего порядка, непрерывные в $O((x_0, y_0)) \colon f'''_{xxy}, f'''_{xyx}, f'''_{yxx}$. Тогда эти производные совпадают. Проверим:
$$f'''_{xxy} \underset{\text{опр}}{=} (f'_x)''_{xy} \underset{\text{по теореме}}{=} (f'_x)''_{yx} \underset{\text{опр}}{=} f'''_{xyx} \quad \text{и} \quad f'''_{xyx} \underset{\text{опр}}{=} (f''_{xy})'_x \underset{\text{по теореме}}{=} (f''_{yx})'_x \underset{\text{опр}}{=} f'''_{yxx}.$$

Аналогично рассматривается равенство других непрерывных смешанных производных, содержащих одинаковое число дифференцирований по $x$ и по $y$.

### Следствие 2
Рассмотрим $\forall n$. Пусть $f(x) = f(x_1, x_2, \dots, x_n)$ определена в $O(x^0)$, $x^0 = (x_1^0, x_2^0, \dots, x_n^0)$. Пусть переменные $x_1, x_2$ меняются, а остальные переменные фиксированы. Рассмотрим:
$$g(x_1, x_2) = f(x_1, x_2, x_3^0, \dots, x_n^0).$$
Тогда по теореме Шварца:
$$\frac{\partial^2 g}{\partial x_1 \partial x_2}(x^0) = \frac{\partial^2 g}{\partial x_2 \partial x_1}(x^0) \iff \frac{\partial^2 f}{\partial x_1 \partial x_2}(x^0) = \frac{\partial^2 f}{\partial x_2 \partial x_1}(x^0).$$

:::note[Вывод]
Для функции $f(x) = f(x_1, x_2, \dots, x_n)$ в $O(x^0)$ совпадают смешанные непрерывные производные, если они содержат одинаковое число дифференцирований по каждой переменной.
:::

---

## 169. Дифференцируемая функция нескольких переменных

### Повторение: $n = 1$
Пусть функция $f(x)$ определена в $O(x_0)$. 
Пусть $\Delta x$ — приращение аргумента $x$, $\Delta y = f(x_0 + \Delta x) - f(x_0)$ — приращение функции.
Функция $f$ дифференцируема, если $\exists A = \text{const}$ такая, что
$$\Delta y = A \cdot \Delta x + \underbrace{o(\Delta x)}_{\gamma(\Delta x)\Delta x}, \quad (1)$$
где $\gamma(\Delta x)$ — б.м. при $\Delta x \to 0$.

:::note[Теорема]
Представление (1) $\iff \exists f'(x_0) = A$.
:::

Итак, представление $\Delta y = f'(x_0)\Delta x + o(\Delta x)$ — условие дифференцируемости для функции одной переменной.

---

### $n = 2$
Пусть функция $z = f(x, y)$ определена в $O((x_0, y_0))$, $\Delta x, \Delta y$ — приращения аргументов.

:::note[Определение]
Функция $z = f(x, y)$ называется дифференцируемой в точке $(x_0, y_0)$, если существуют константы $A, B$ такие, что
$$\Delta z = f(x_0 + \Delta x, y_0 + \Delta y) - f(x_0, y_0) = A \cdot \Delta x + B \cdot \Delta y + o(\rho),$$
где $\rho = \sqrt{(\Delta x)^2 + (\Delta y)^2}$, $(\Delta x, \Delta y) \to (0, 0)$.
:::

:::note[Теорема (о непрерывности дифференцируемой функции)]
$z = f(x, y)$ дифференцируема в точке $(x_0, y_0) \implies f$ непрерывна в точке $(x_0, y_0)$.
:::

<details>
<summary>Доказательство</summary>

$\Delta x, \Delta y$ — приращения. Нужно доказать, что $\lim_{(\Delta x, \Delta y) \to (0,0)} f(x_0 + \Delta x, y_0 + \Delta y) = f(x_0, y_0)$.
Из условия дифференцируемости:
$$f(x_0 + \Delta x, y_0 + \Delta y) - f(x_0, y_0) = \underbrace{A \cdot \Delta x}_{\to 0} + \underbrace{B \cdot \Delta y}_{\to 0} + \underbrace{o(\rho)}_{\to 0 \text{ б.м.}}$$
$\implies f(x_0 + \Delta x, y_0 + \Delta y) - f(x_0, y_0) \to 0$ при $(\Delta x, \Delta y) \to (0, 0)$ — функция непрерывна. $\bullet$

</details>

:::note[Примечание]
Обратное утверждение неверно. Не всякая непрерывная функция является дифференцируемой.
:::

:::note[Теорема (необходимое условие дифференцируемости)]
Функция $z = f(x, y)$ дифференцируема в точке $(x_0, y_0) \implies \exists \frac{\partial f}{\partial x}(x_0, y_0), \exists \frac{\partial f}{\partial y}(x_0, y_0)$.
:::

<details>
<summary>Доказательство</summary>

Докажем, что существует $\frac{\partial f}{\partial x}$. Пусть $\Delta x \neq 0, \Delta y = 0$. Частное приращение:
$$\Delta_x z = f(x_0 + \Delta x, y_0) - f(x_0, y_0),$$
частная производная $f'_x(x_0, y_0) = \lim_{\Delta x \to 0} \frac{\Delta_x z}{\Delta x}$.
Из определения дифференцируемости:
$$\Delta_x z = A \cdot \Delta x + B \cdot 0 + o(\rho), \quad \rho = \sqrt{(\Delta x)^2 + 0^2} = |\Delta x|,$$
$$\frac{\Delta_x z}{\Delta x} = A + \frac{o(\rho)}{\Delta x}, \quad \rho = |\Delta x|$$
Пусть $\Delta x \to 0$, тогда $\exists \lim_{\Delta x \to 0} \frac{\Delta_x z}{\Delta x} = A$, т.е. $\frac{\partial f}{\partial x}(x_0, y_0) = A$.
Аналогично доказывается, что $\frac{\partial f}{\partial y}(x_0, y_0) = B$. $\bullet$

</details>

Теорема позволяет записать условие дифференцируемости $\Delta z = A \cdot \Delta x + B \cdot \Delta y + o(\rho)$ с помощью частных производных:
$$\Delta z = f'_x(x_0, y_0)\Delta x + f'_y(x_0, y_0)\Delta y + o(\rho).$$

:::note[Примечание]
Утверждение, обратное данной теореме, не верно (т.е. это необходимое условие).
:::

:::tip[Контрпримеры]
1. $f(x, y) = \sqrt{x^2 + y^2}$, $\lim_{(x, y) \to (0,0)} \sqrt{x^2 + y^2} = 0 = f(0,0)$. Функция непрерывна в точке $(0,0)$, но не дифференцируема. Проверим: $f(x, 0) = \sqrt{x^2 + 0} = |x|$, частная производная $f'_x(0,0)$ не существует. Аналогично не существует частная производная $f'_y(0,0)$. Из только что доказанной теоремы следует, что функция не дифференцируема.
2. $f(x, y) = K(x, y)$, где $K(x, y) = \begin{cases} 1, xy = 0 \\ 0, xy \neq 0 \end{cases}$. Существуют частные производные $f(x,0) = 1, f'_x(0,0) = 0$; $f(0,y) = 1, f'_y(0,0) = 0$. При этом функция в точке $(0,0)$ разрывна. В каждой окрестности точки $(0,0)$ $f$ принимает значения и «0» и «1», следовательно, она не дифференцируема. Наличие частных производных не гарантирует дифференцируемости.
:::

:::note[Теорема (о достаточном условии дифференцируемости)]
Пусть функция $z = f(x, y)$ определена в $O((x_0, y_0))$, во всех точках $(x, y) \in O((x_0, y_0))$ существуют частные производные $f'_x(x, y), f'_y(x, y)$, причем $f'_x, f'_y$ непрерывны в точке $(x_0, y_0)$. Тогда $f(x, y)$ дифференцируема в точке $(x_0, y_0)$.
:::

<details>
<summary>Доказательство</summary>

Задаем приращения $\Delta x, \Delta y$, тогда $\Delta z = f(x_0 + \Delta x, y_0 + \Delta y) - f(x_0, y_0)$.
$$\Delta z = [f(x_0 + \Delta x, y_0 + \Delta y) - f(x_0 + \Delta x, y_0)] + [f(x_0 + \Delta x, y_0) - f(x_0, y_0)] =$$
(по теореме Лагранжа) $= f'_y(x_0 + \Delta x, \xi_1)\Delta y + f'_x(\xi_2, y_0)\Delta x$,
где $\xi_1$ лежит между $y_0$ и $y_0 + \Delta y$, $\xi_2$ лежит между $x_0$ и $x_0 + \Delta x$.
Прибавим и вычтем одинаковые слагаемые в полученном выражении для $\Delta z$:
$$\Delta z = [f'_y(x_0 + \Delta x, \xi_1) - f'_y(x_0, y_0) + f'_y(x_0, y_0)]\Delta y + [f'_x(\xi_2, y_0) - f'_x(x_0, y_0) + f'_x(x_0, y_0)]\Delta x =$$
$$= f'_y(x_0, y_0)\Delta y + \beta(\Delta x, \Delta y)\Delta y + f'_x(x_0, y_0)\Delta x + \alpha(\Delta x, \Delta y)\Delta x.$$
$$\Delta z = f'_x(x_0, y_0)\Delta x + f'_y(x_0, y_0)\Delta y + \alpha \cdot \Delta x + \beta \cdot \Delta y.$$
Для выполнения II нужно проверить, что $\alpha \to 0, \beta \to 0$ при $\Delta x \to 0, \Delta y \to 0$.
$\beta = f'_y(x_0 + \Delta x, \xi_1) - f'_y(x_0, y_0) \to 0$ при $\Delta x \to 0, \Delta y \to 0$, т.к. $f'_y$ — непрерывна.
$\alpha = f'_x(\xi_2, y_0) - f'_x(x_0, y_0) \to 0$ при $\Delta x \to 0, \Delta y \to 0$, т.к. $f'_x$ — непрерывна.
II выполнено $\implies$ функция дифференцируема. $\bullet$

</details>

:::note[Примечание]
Обратная теорема неверна. Из дифференцируемости функции в точке не следует, что её частные производные непрерывны в этой точке.
:::

---

Лекция 40

:::tip[Пример]
$$f(x, y) = H(x, y) = \begin{cases} x^2 + y^2, & x, y \in \mathbb{Q} \\ 0, & x \notin \mathbb{Q} \lor y \notin \mathbb{Q} \end{cases}, \quad (x_0, y_0) = (0,0).$$
Задаем приращения $\Delta x, \Delta y$, тогда
$$\Delta z = f(0 + \Delta x, 0 + \Delta y) - f(0,0) = \begin{cases} (\Delta x)^2 + (\Delta y)^2, & \Delta x, \Delta y \in \mathbb{Q} \\ 0, & \Delta x \notin \mathbb{Q} \lor \Delta y \notin \mathbb{Q} \end{cases} =$$
$$= \begin{cases} 0 \cdot \Delta x + 0 \cdot \Delta y + \Delta x \cdot \Delta x + \Delta y \cdot \Delta y, & \Delta x, \Delta y \in \mathbb{Q} \\ 0 \cdot (\alpha = \beta = 0), & \Delta x \notin \mathbb{Q} \lor \Delta y \notin \mathbb{Q} \end{cases}$$
$\Delta z = 0 \cdot \Delta x + 0 \cdot \Delta y + \alpha \cdot \Delta x + \beta \cdot \Delta y$ — вид II, где $A = 0, B = 0, \alpha, \beta$ — б.м. $\implies f(x, y) = H(x, y)$ дифференцируема в точке $(0,0)$, в частности, $\exists f'_x(0,0) = A = 0, \exists f'_y(0,0) = B = 0$.

Проверим, что в остальных точках производных нет. Берем сечение $x = 0$:
$$f(0, y) = H(0, y) = \begin{cases} y^2, & y \in \mathbb{Q} \\ 0, & y \notin \mathbb{Q} \end{cases}.$$
Если $y \neq 0$, $f'_y$ не существует — функция по $y$ как функция одной переменной разрывна. Аналогично не существует $f'_x$ для $(x, y) \neq (0,0)$ — функция по $x$ как функция одной переменной разрывна. Нигде в окрестности точки $(0,0)$ частных производных нет.
:::

:::note[Итог]
Пусть функция огран. $z = f(x, y)$ определена в $O((x_0, y_0))$.
$$f(x, y) \text{ непрерывна в } (x_0, y_0) \quad \text{неверно} \impliedby \quad f(x, y) \text{ дифференцируема в } (x_0, y_0)$$
$$\Updownarrow$$
$$f'_x(x, y) \text{ и } f'_y(x, y) \text{ непрерывны в } (x_0, y_0) \implies f(x, y) \text{ дифференцируема в } (x_0, y_0) \implies \text{существуют } f'_x(x_0, y_0), f'_y(x_0, y_0)$$
:::

---

## 170. Дифференцируемые функции $n$-переменных

Возьмем $\forall n$, пусть $u = f(x_1, x_2, \dots, x_n)$ определена в $O(x^0)$, $x^0 = (x_1^0, x_2^0, \dots, x_n^0)$.

:::note[Определение]
$\Delta x = (\Delta x_1, \Delta x_2, \dots, \Delta x_n)$ — приращение аргумента, $\Delta u = f(x^0 + \Delta x) - f(x^0)$ — приращение функции ($x$ и $\Delta x$ многомерны).
Функция $u = f(x_1, x_2, \dots, x_n)$ называется дифференцируемой в $x^0$, если выполняются следующие (эквивалентные) условия: $\exists A_1, A_2, \dots, A_n$
1. $(\text{I}) \colon \Delta u = A_1\Delta x_1 + \dots + A_n\Delta x_n + o(\rho), \quad \rho = \sqrt{\sum_{k=1}^n (\Delta x_k)^2}, \quad \rho \to 0;$
2. $(\text{II}) \colon \Delta u = \sum_{k=1}^n A_k \Delta x_k + \sum_{k=1}^n \alpha_k(\Delta x)\Delta x_k, \quad \alpha_k \text{ — б.м. } k = \overline{1, n}$.
:::

Имеют место следующие теоремы:
1. **Теорема 1.** $f$ дифференцируема в $x^0 \implies f$ непрерывна в $x^0$ (обратное утверждение неверно).
2. **Теорема 2.** $f$ дифференцируема в $x^0 \implies \exists \frac{\partial f}{\partial x_k}(x^0), \forall k = \overline{1, n}$ (обратное утверждение неверно).

---

## 171. Дифференциал функции нескольких переменных

### $n = 1$
Рассмотрим функцию $y = f(x)$, заданную в окрестности точки $x_0$. Пусть $f$ дифференцируема в точке $x_0 \implies \Delta y = f'(x_0)\Delta x + o(\Delta x)$.

:::note[Определение]
$dx = \Delta x$ — дифференциал независимой переменной, $dy = f'(x_0)dx$ — дифференциал функции.
:::

---

### $n = 2$
Рассмотрим функцию $z = f(x, y)$, пусть $f$ дифференцируема в точке $(x_0, y_0)$.

:::note[Определение]
Дифференциалами независимых переменных называются $dx = \Delta x, dy = \Delta y$.
:::

:::note[Определение]
Дифференциалом функции $z = f(x, y)$ называется
$$dz = f'_x(x_0, y_0)dx + f'_y(x_0, y_0)dy.$$
:::

Тогда приращение функции можно представить в виде:
$$\Delta z = dz + o(\rho), \quad \Delta z - dz = o(\rho), \quad \rho \to 0.$$

#### Свойства дифференциала:
1. $dz = f'_x(x_0, y_0)dx + f'_y(x_0, y_0)dy = A \cdot \Delta x + B \cdot \Delta y$ — дифференциал есть линейная функция от $\Delta x, \Delta y$.
2. $\Delta z - dz = o(\rho)$ — дифференциал $dz$ есть главная часть приращения $\Delta z$. При этом $dz \neq o(\rho)$, если $A^2 + B^2 \neq 0$.

---

Дифференциал функции нескольких переменных (для $\forall n$):
$$du = \sum_{k=1}^n \frac{\partial f}{\partial x_k}(x^0)dx_k = \left(\sum_{k=1}^n \frac{\partial}{\partial x_k}dx_k\right)f(x).$$
