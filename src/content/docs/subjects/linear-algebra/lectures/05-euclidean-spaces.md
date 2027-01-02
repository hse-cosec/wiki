---
title: "Лекция 5. Евклидовы пространства"
description: "Абстрактные линейные пространства и изоморфизм, вещественные и комплексные евклидовы пространства, неравенство Коши–Буняковского, матрица Грама, ортогонализация Грама–Шмидта, ортогональные проекции, метод наименьших квадратов и эрмитовы матрицы."
status: AI-draft
sidebar:
  order: 5
---

До сих пор мы работали только со столбцами из $\mathbb{R}^n$ — в них легко складывать и умножать на число, но совершенно одинаково устроены многочлены, матрицы и непрерывные функции. Обобщение понятия вектора на произвольные объекты даёт **абстрактное линейное пространство**. Однако в линейном пространстве ещё нет геометрии: нельзя измерить длину вектора, угол между ними или «опустить перпендикуляр» (что необходимо, например, для приближения несовместных систем). Для этого пространство нужно наделить **скалярным произведением** — так возникает **евклидово пространство**.

---

## 1. Линейные пространства над полем $P$ и изоморфизм

:::note[Определение (абстрактное линейное пространство)]
Множество $V$ с операциями сложения векторов и умножения вектора на скаляр из поля $P$ ($P = \mathbb{R}$ или $\mathbb{C}$) называется **линейным пространством над полем $P$**, если выполнены 8 аксиом:

1. $\mathbf{v}_1 + \mathbf{v}_2 = \mathbf{v}_2 + \mathbf{v}_1$ (коммутативность сложения);
2. $(\mathbf{v}_1 + \mathbf{v}_2) + \mathbf{v}_3 = \mathbf{v}_1 + (\mathbf{v}_2 + \mathbf{v}_3)$ (ассоциативность сложения);
3. существует нулевой вектор $\mathbf{0}$: $\mathbf{0} + \mathbf{v} = \mathbf{v}$;
4. для каждого $\mathbf{v}$ существует противоположный $-\mathbf{v}$: $\mathbf{v} + (-\mathbf{v}) = \mathbf{0}$;
5. $1\cdot \mathbf{v} = \mathbf{v}$;
6. $(\lambda \mu)\mathbf{v} = \lambda(\mu \mathbf{v})$;
7. $(\lambda + \mu)\mathbf{v} = \lambda \mathbf{v} + \mu \mathbf{v}$;
8. $\lambda(\mathbf{v}_1 + \mathbf{v}_2) = \lambda \mathbf{v}_1 + \lambda \mathbf{v}_2$.
:::

Все понятия [Лекции 2](../02-linear-systems-and-spaces/) — линейная зависимость, подпространство, линейная оболочка, базис и размерность $\dim V$ — переносятся на любое конечномерное линейное пространство $V$ без единого изменения.

| Пространство | Описание | Поле | Размерность |
| :--- | :--- | :---: | :---: |
| $\mathbb{R}^n$ | Столбцы длины $n$ с вещественными числами | $\mathbb{R}$ | $n$ |
| $\mathbb{C}^n$ | Столбцы длины $n$ с комплексными числами | $\mathbb{C}$ | $n$ |
| $\mathbb{C}^n$ (овеществление) | Те же столбцы, умножение только на $\lambda \in \mathbb{R}$ | $\mathbb{R}$ | $2n$ |
| $M_m^n(\mathbb{R})$ | Матрицы размера $m \times n$ | $\mathbb{R}$ | $mn$ |
| $P_n[x]$ | Многочлены степени $\le n$ (и нулевой многочлен) | $\mathbb{R}$ или $\mathbb{C}$ | $n + 1$ |
| Симметрические матрицы $L_1 \subset M_n(\mathbb{R})$ | $A = A^T$ | $\mathbb{R}$ | $\frac{n(n+1)}{2}$ |
| Кососимметрические матрицы $L_2 \subset M_n(\mathbb{R})$ | $A = -A^T$ | $\mathbb{R}$ | $\frac{n(n-1)}{2}$ |

Пространства $C[0, 1]$ (непрерывные функции на отрезке) и $P[x]$ (все многочлены без ограничения степени) не имеют конечного базиса и называются **бесконечномерными**.

:::note[Определение (изоморфизм линейных пространств)]
Два линейных пространства $V$ и $W$ над одним полем $P$ называются **изоморфными**, если существует биективное линейное отображение $\phi: V \to W$, сохраняющее линейные операции:

$$
\phi(\mathbf{v}_1 + \mathbf{v}_2) = \phi(\mathbf{v}_1) + \phi(\mathbf{v}_2), \qquad \phi(\alpha \mathbf{v}) = \alpha \phi(\mathbf{v}).
$$

:::

:::note[Теорема (классификация конечномерных пространств)]
Любые два конечномерных линейных пространства над одним полем $P$ одинаковой размерности $n$ изоморфны (и, в частности, изоморфны координатному пространству $P^n$).
:::

**Идея.** Фиксируем базис — и каждый вектор однозначно кодируется столбцом своих координат в этом базисе, а линейные операции над векторами превращаются в покомпонентные операции над столбцами.

<details>
<summary>Доказательство</summary>

Зафиксируем базис $\mathbf{e}_1, \dots, \mathbf{e}_n$ в $V$. Каждому вектору $\mathbf{v} = \sum_{i=1}^n \alpha_i \mathbf{e}_i$ сопоставим столбец его координат $\phi(\mathbf{v}) = (\alpha_1, \dots, \alpha_n)^T \in P^n$.

- **Линейность:** при сложении векторов и умножении на скаляр их координаты в фиксированном базисе складываются и умножаются на скаляр, то есть $\phi$ линейно.
- **Биективность:** в силу существования и единственности разложения по базису каждому столбцу $(\alpha_1, \dots, \alpha_n)^T \in P^n$ соответствует ровно один вектор $\sum \alpha_i \mathbf{e}_i \in V$.

Если $\dim W = n$, то $V \cong P^n$ и $W \cong P^n$, а композиция изоморфизмов задаёт изоморфизм $V \cong W$.

</details>

---

## 2. Вещественное евклидово пространство

:::note[Определение (скалярное произведение над $\mathbb{R}$)]
**Скалярным произведением** в вещественном линейном пространстве $V$ называется функция $(\mathbf{a}, \mathbf{b}) \in \mathbb{R}$, удовлетворяющая четырём аксиомам для любых $\mathbf{a}, \mathbf{b}, \mathbf{c} \in V$ и $\lambda \in \mathbb{R}$:

1. $(\mathbf{a} + \mathbf{b}, \mathbf{c}) = (\mathbf{a}, \mathbf{c}) + (\mathbf{b}, \mathbf{c})$ (аддитивность);
2. $(\lambda \mathbf{a}, \mathbf{b}) = \lambda (\mathbf{a}, \mathbf{b})$ (однородность);
3. $(\mathbf{a}, \mathbf{b}) = (\mathbf{b}, \mathbf{a})$ (симметричность);
4. $(\mathbf{a}, \mathbf{a}) > 0$ при $\mathbf{a} \neq \mathbf{0}$ (положительная определённость; при этом $(\mathbf{0}, \mathbf{0}) = 0$).

Вещественное линейное пространство с заданным скалярным произведением называется **евклидовым пространством** $E$.
:::

Из симметричности и линейности по первому аргументу вытекает линейность и по второму аргументу (билинейность). Примеры:
- **Стандартное пространство $E^n$:** $(\mathbf{a}, \mathbf{b}) = \sum_{i=1}^n a_i b_i$.
- **Пространство $C_2[a, b]$:** $(f, g) = \int_a^b f(t) g(t)\,dt$ (и его конечномерное подпространство $P_n[x]$).

Через скалярное произведение определяются метрические понятия:
- **Длина (норма) вектора:** $|\mathbf{a}| = \sqrt{(\mathbf{a}, \mathbf{a})}$.
- **Угол** между ненулевыми векторами $\mathbf{a}, \mathbf{b}$: $\cos\varphi = \frac{(\mathbf{a}, \mathbf{b})}{|\mathbf{a}|\,|\mathbf{b}|}$, $\varphi \in [0, \pi]$.

Чтобы выражение $\cos\varphi$ имело смысл (не выходило за пределы $[-1, 1]$), необходимо ключевое неравенство.

:::note[Теорема (неравенство Коши–Буняковского)]
Для любых векторов $\mathbf{a}, \mathbf{b} \in E$:

$$
|(\mathbf{a}, \mathbf{b})| \le |\mathbf{a}|\,|\mathbf{b}|,
$$

причём равенство достигается тогда и только тогда, когда векторы $\mathbf{a}$ и $\mathbf{b}$ линейно зависимы (коллинеарны).
:::

**Идея.** Длина вектора $t\mathbf{a} + \mathbf{b}$ всегда неотрицательна, а её квадрат — это квадратный трёхчлен от $t$; неположительность квадратичной функции равносильна неположительности её дискриминанта.

<details>
<summary>Доказательство</summary>

**Шаг 1 (вырожденный случай).** Если $\mathbf{a} = \mathbf{0}$, то $(\mathbf{0}, \mathbf{b}) = 0$ и $|\mathbf{0}|\,|\mathbf{b}| = 0$, неравенство превращается в равенство, а векторы линейно зависимы.

**Шаг 2 (квадратный трёхчлен при $\mathbf{a} \neq \mathbf{0}$).** По аксиоме положительной определённости для любого $t \in \mathbb{R}$:

$$
f(t) = (t\mathbf{a} + \mathbf{b}, t\mathbf{a} + \mathbf{b}) = (\mathbf{a}, \mathbf{a})t^2 + 2(\mathbf{a}, \mathbf{b})t + (\mathbf{b}, \mathbf{b}) \ge 0.
$$

Поскольку коэффициент при $t^2$ равен $|\mathbf{a}|^2 > 0$, квадратный трёхчлен неотрицателен на всей прямой тогда и только тогда, когда его дискриминант неположителен:

$$
\frac{D}{4} = (\mathbf{a}, \mathbf{b})^2 - (\mathbf{a}, \mathbf{a})(\mathbf{b}, \mathbf{b}) \le 0 \implies |(\mathbf{a}, \mathbf{b})| \le |\mathbf{a}|\,|\mathbf{b}|.
$$

**Шаг 3 (случай равенства).** Равенство достигается тогда и только тогда, когда $D = 0$, то есть уравнение $f(t) = 0$ имеет корень $t_0 \in \mathbb{R}$. В силу положительной определённости $f(t_0) = |t_0 \mathbf{a} + \mathbf{b}|^2 = 0 \iff t_0 \mathbf{a} + \mathbf{b} = \mathbf{0}$, то есть $\mathbf{b} = -t_0 \mathbf{a}$.

</details>

**Следствие (неравенство треугольника):** $|\mathbf{a} + \mathbf{b}| \le |\mathbf{a}| + |\mathbf{b}|$ (проверяется возведением в квадрат: $|\mathbf{a} + \mathbf{b}|^2 = |\mathbf{a}|^2 + 2(\mathbf{a}, \mathbf{b}) + |\mathbf{b}|^2 \le |\mathbf{a}|^2 + 2|\mathbf{a}|\,|\mathbf{b}| + |\mathbf{b}|^2 = (|\mathbf{a}| + |\mathbf{b}|)^2$).

### Матрица Грама

:::note[Определение (матрица Грама)]
**Матрицей Грама** системы векторов $\mathbf{a}_1, \dots, \mathbf{a}_k \in E$ называется квадратная матрица порядка $k$ из их попарных скалярных произведений:

$$
G(\mathbf{a}_1, \dots, \mathbf{a}_k) = (g_i^j), \qquad g_i^j = (\mathbf{a}_i, \mathbf{a}_j).
$$

:::

:::note[Теорема (скалярное произведение в произвольном базисе)]
Если $\mathbf{e}_1, \dots, \mathbf{e}_n$ — базис пространства $E$ с матрицей Грама $G$, а $\mathbf{x} = \sum_{i=1}^n x_i \mathbf{e}_i$ и $\mathbf{y} = \sum_{j=1}^n y_j \mathbf{e}_j$, то:

$$
(\mathbf{x}, \mathbf{y}) = \mathbf{x}^T G \mathbf{y} = \sum_{i,j=1}^n g_i^j x_i y_j.
$$

:::

:::caution[Когда матрица Грама невырождена?]
Матрица Грама всегда симметрична ($G^T = G$). Однако положительно определена ($\det G > 0$) она **только для линейно независимой** системы векторов. Если векторы $\mathbf{a}_1, \dots, \mathbf{a}_k$ линейно зависимы ($\sum \lambda_i \mathbf{a}_i = \mathbf{0}$), то $\boldsymbol{\lambda}^T G \boldsymbol{\lambda} = |\sum \lambda_i \mathbf{a}_i|^2 = 0$, откуда $G \boldsymbol{\lambda} = \mathbf{0}$ и $\det G = 0$.
:::

---

## 3. Ортогональные системы и процесс Грама–Шмидта

В произвольном базисе формула $(\mathbf{x}, \mathbf{y}) = \mathbf{x}^T G \mathbf{y}$ содержит все $n^2$ перекрёстных слагаемых. Всё резко упрощается, если векторы базиса взаимно перпендикулярны и имеют единичную длину: тогда $G = E$, и любое евклидово пространство размерности $n$ ведёт себя в точности как $E^n$.

:::note[Определение (ортогональная и ортонормальная системы)]
Векторы $\mathbf{a}$ и $\mathbf{b}$ называются **ортогональными** ($\mathbf{a} \perp \mathbf{b}$), если $(\mathbf{a}, \mathbf{b}) = 0$. Система векторов $\mathbf{a}_1, \dots, \mathbf{a}_k$ называется:
- **ортогональной**, если $(\mathbf{a}_i, \mathbf{a}_j) = 0$ при всех $i \neq j$;
- **ортонормальной (ортонормированной)**, если она ортогональна и $|\mathbf{a}_i| = 1$ для всех $i$.
:::

:::note[Теорема (независимость ортогональной системы и теорема Пифагора)]
1. Любая ортогональная система ненулевых векторов линейно независима.
2. Для любой ортогональной системы векторов $\mathbf{a}_1, \dots, \mathbf{a}_k$ справедлива **обобщённая теорема Пифагора**:
   $$
   |\mathbf{a}_1 + \mathbf{a}_2 + \dots + \mathbf{a}_k|^2 = |\mathbf{a}_1|^2 + |\mathbf{a}_2|^2 + \dots + |\mathbf{a}_k|^2.
   $$
:::

<details>
<summary>Доказательство</summary>

**Шаг 1 (линейная независимость).** Пусть $\sum_{j=1}^k \lambda_j \mathbf{a}_j = \mathbf{0}$. Умножим обе части скалярно на фиксированный вектор $\mathbf{a}_i$:

$$
0 = \left(\sum_{j=1}^k \lambda_j \mathbf{a}_j,\, \mathbf{a}_i\right) = \sum_{j=1}^k \lambda_j (\mathbf{a}_j, \mathbf{a}_i) = \lambda_i (\mathbf{a}_i, \mathbf{a}_i).
$$

Так как $\mathbf{a}_i \neq \mathbf{0}$, имеем $(\mathbf{a}_i, \mathbf{a}_i) > 0$, откуда $\lambda_i = 0$ для всех $i = 1, \dots, k$.

**Шаг 2 (теорема Пифагора).** Раскроем скалярный квадрат:

$$
\left|\sum_{i=1}^k \mathbf{a}_i\right|^2 = \left(\sum_{i=1}^k \mathbf{a}_i,\, \sum_{j=1}^k \mathbf{a}_j\right) = \sum_{i=1}^k |\mathbf{a}_i|^2 + \sum_{i \neq j} (\mathbf{a}_i, \mathbf{a}_j) = \sum_{i=1}^k |\mathbf{a}_i|^2,
$$

так как при $i \neq j$ слагаемые $(\mathbf{a}_i, \mathbf{a}_j) = 0$.

</details>

В ортонормальном базисе $(\mathbf{e}_1, \dots, \mathbf{e}_n)$ матрица Грама равна $E$, поэтому $(\mathbf{x}, \mathbf{y}) = \sum_{i=1}^n x_i y_i$, и координатное отображение $\mathbf{x} \mapsto (x_1, \dots, x_n)^T$ задаёт **изометрический изоморфизм** (сохраняющий скалярные произведения и длины) между $E$ и $E^n$.

Но существует ли ортонормальный базис в любом конечномерном евклидовом пространстве? Да — его строит конструктивный **процесс Грама–Шмидта**.

:::note[Теорема (процесс ортогонализации Грама–Шмидта)]
Для любого базиса $\mathbf{a}_1, \dots, \mathbf{a}_n$ подпространства $L \subset E$ существует ортогональный базис $\mathbf{u}_1, \dots, \mathbf{u}_n$ того же подпространства такой, что $\langle \mathbf{u}_1, \dots, \mathbf{u}_k \rangle = \langle \mathbf{a}_1, \dots, \mathbf{a}_k \rangle$ для всех $k = 1, \dots, n$:

$$
\mathbf{u}_1 = \mathbf{a}_1, \qquad \mathbf{u}_{k+1} = \mathbf{a}_{k+1} - \sum_{i=1}^k \frac{(\mathbf{a}_{k+1}, \mathbf{u}_i)}{(\mathbf{u}_i, \mathbf{u}_i)} \mathbf{u}_i.
$$

Последующая нормировка $\mathbf{e}_i = \frac{\mathbf{u}_i}{|\mathbf{u}_i|}$ даёт **ортонормальный базис** подпространства $L$.
:::

**Идея.** На каждом шаге из нового вектора $\mathbf{a}_{k+1}$ вычитается его проекция на уже построенную ортогональную систему $\mathbf{u}_1, \dots, \mathbf{u}_k$; остаток гарантированно ненулевой (из-за независимости $\mathbf{a}_i$) и перпендикулярен всем предыдущим $\mathbf{u}_i$.

<details>
<summary>Доказательство (по индукции)</summary>

**База индукции ($k = 1$).** $\mathbf{u}_1 = \mathbf{a}_1 \neq \mathbf{0}$, так как $\mathbf{a}_1$ входит в базис; равенство $\langle \mathbf{u}_1 \rangle = \langle \mathbf{a}_1 \rangle$ выполняется по определению $\mathbf{u}_1 = \mathbf{a}_1$.

**Индукционный переход.** Пусть $\mathbf{u}_1, \dots, \mathbf{u}_k$ уже построены, ненулевые, попарно ортогональны и $\langle \mathbf{u}_1, \dots, \mathbf{u}_k \rangle = \langle \mathbf{a}_1, \dots, \mathbf{a}_k \rangle$. Проверим ортогональность $\mathbf{u}_{k+1}$ любому $\mathbf{u}_j$ ($1 \le j \le k$):

$$
(\mathbf{u}_{k+1}, \mathbf{u}_j) = (\mathbf{a}_{k+1}, \mathbf{u}_j) - \sum_{i=1}^k \frac{(\mathbf{a}_{k+1}, \mathbf{u}_i)}{(\mathbf{u}_i, \mathbf{u}_i)} (\mathbf{u}_i, \mathbf{u}_j) = (\mathbf{a}_{k+1}, \mathbf{u}_j) - \frac{(\mathbf{a}_{k+1}, \mathbf{u}_j)}{(\mathbf{u}_j, \mathbf{u}_j)}(\mathbf{u}_j, \mathbf{u}_j) = 0,
$$

так как $(\mathbf{u}_i, \mathbf{u}_j) = 0$ при $i \neq j$. При этом $\mathbf{u}_{k+1} \neq \mathbf{0}$, иначе $\mathbf{a}_{k+1}$ выражался бы через $\mathbf{u}_1, \dots, \mathbf{u}_k$, то есть через $\mathbf{a}_1, \dots, \mathbf{a}_k$, что противоречит линейной независимости базиса. Наконец, по формуле определения $\mathbf{u}_{k+1}$ и $\mathbf{a}_{k+1}$ отличаются на вектор из $\langle \mathbf{u}_1, \dots, \mathbf{u}_k \rangle$, значит $\langle \mathbf{u}_1, \dots, \mathbf{u}_{k+1} \rangle = \langle \mathbf{a}_1, \dots, \mathbf{a}_{k+1} \rangle$.

</details>

---

```viz
{
  "type": "gram-schmidt",
  "ang1": 20,
  "ang2": 62,
  "len2": 2.3,
  "title": "Процесс ортогонализации Грама–Шмидта и ортогональная проекция",
  "subtitle": "Крутите исходные векторы a₁, a₂ и наблюдайте построение проекции и ортонормированного базиса (e₁, e₂) на единичной окружности."
}
```

## 4. Ортогональное дополнение и ортогональная проекция

:::note[Определение (ортогональное дополнение)]
**Ортогональным дополнением** множества $M \subset E$ называется множество всех векторов пространства $E$, ортогональных каждому вектору из $M$:

$$
M^\perp = \{\mathbf{b} \in E \mid (\mathbf{b}, \mathbf{a}) = 0 \;\;\forall \mathbf{a} \in M\}.
$$

:::

**Основные свойства:**
- $M^\perp$ всегда является линейным подпространством в $E$; при этом $\{\mathbf{0}\}^\perp = E$ и $E^\perp = \{\mathbf{0}\}$.
- Вектор $\mathbf{b}$ ортогонален линейной оболочке $\langle \mathbf{a}_1, \dots, \mathbf{a}_k \rangle$ тогда и только тогда, когда $\mathbf{b} \perp \mathbf{a}_i$ для всех $i = 1, \dots, k$.

Суммой подпространств $L_1 + L_2$ называется множество $\{\mathbf{y} + \mathbf{z} \mid \mathbf{y} \in L_1,\, \mathbf{z} \in L_2\}$. Сумма называется **прямой** ($L_1 \oplus L_2$), если представление каждого вектора $\mathbf{x} = \mathbf{y} + \mathbf{z}$ ($\mathbf{y} \in L_1, \mathbf{z} \in L_2$) единственно. Это равносильно условию $L_1 \cap L_2 = \{\mathbf{0}\}$.

:::note[Теорема (ортогональное разложение пространства)]
Для любого конечномерного подпространства $L \subset E$ справедливо разложение:

$$
E = L \oplus L^\perp, \qquad \dim L + \dim L^\perp = \dim E \quad (\text{в конечномерном } E).
$$

:::

<details>
<summary>Доказательство</summary>

**Шаг 1 (единственность суммы: $L \cap L^\perp = \{\mathbf{0}\}$).** Если $\mathbf{v} \in L \cap L^\perp$, то $\mathbf{v}$ ортогонален сам себе: $(\mathbf{v}, \mathbf{v}) = 0$, откуда $\mathbf{v} = \mathbf{0}$.

**Шаг 2 (существование разложения).** Выберем ортонормальный базис $\mathbf{e}_1, \dots, \mathbf{e}_r$ в $L$ (процесс Грама–Шмидта). Для произвольного $\mathbf{a} \in E$ положим:

$$
\mathbf{b} = \sum_{i=1}^r (\mathbf{a}, \mathbf{e}_i)\mathbf{e}_i \in L, \qquad \mathbf{c} = \mathbf{a} - \mathbf{b}.
$$

Проверим, что $\mathbf{c} \in L^\perp$: для каждого базисного вектора $\mathbf{e}_j$ ($1 \le j \le r$):

$$
(\mathbf{c}, \mathbf{e}_j) = (\mathbf{a}, \mathbf{e}_j) - \sum_{i=1}^r (\mathbf{a}, \mathbf{e}_i)(\mathbf{e}_i, \mathbf{e}_j) = (\mathbf{a}, \mathbf{e}_j) - (\mathbf{a}, \mathbf{e}_j) = 0.
$$

Значит, $\mathbf{c} \perp L$ и $\mathbf{a} = \mathbf{b} + \mathbf{c} \in L + L^\perp$.

</details>

:::note[Определение (ортогональная проекция и составляющая)]
Для произвольного $\mathbf{a} \in E$ единственное разложение $\mathbf{a} = \mathbf{b} + \mathbf{c}$ ($\mathbf{b} \in L$, $\mathbf{c} \in L^\perp$) задаёт:
- **ортогональную проекцию** $\mathbf{b} = \operatorname{pr}_L \mathbf{a} \in L$;
- **ортогональную составляющую** $\mathbf{c} = \operatorname{ort}_L \mathbf{a} = \mathbf{a} - \operatorname{pr}_L \mathbf{a} \in L^\perp$.
:::

- **Линейность:** $\operatorname{pr}_L(\alpha \mathbf{a} + \beta \mathbf{b}) = \alpha \operatorname{pr}_L \mathbf{a} + \beta \operatorname{pr}_L \mathbf{b}$.
- **Минимизирующее свойство («перпендикуляр короче любой наклонной»):** для любого $\mathbf{v} \in L$ выполняется $|\mathbf{a} - \mathbf{v}| \ge |\mathbf{a} - \operatorname{pr}_L \mathbf{a}|$, причём равенство возможно только при $\mathbf{v} = \operatorname{pr}_L \mathbf{a}$ (по теореме Пифагора $|\mathbf{a} - \mathbf{v}|^2 = |\operatorname{ort}_L \mathbf{a} + (\operatorname{pr}_L \mathbf{a} - \mathbf{v})|^2 = |\operatorname{ort}_L \mathbf{a}|^2 + |\operatorname{pr}_L \mathbf{a} - \mathbf{v}|^2$).

### Два способа нахождения ортогональной проекции на $L = \langle \mathbf{a}_1, \dots, \mathbf{a}_k \rangle$

1. **Через ортонормальный базис $\mathbf{e}_1, \dots, \mathbf{e}_r$ подпространства $L$ (коэффициенты Фурье):**
   $$
   \operatorname{pr}_L \mathbf{a} = \sum_{i=1}^r (\mathbf{a}, \mathbf{e}_i)\,\mathbf{e}_i.
   $$
2. **Через матрицу Грама (без ортогонализации):** ищем $\operatorname{pr}_L \mathbf{a} = \sum_{i=1}^k \alpha_i \mathbf{a}_i$ из условия $(\mathbf{a} - \operatorname{pr}_L \mathbf{a}, \mathbf{a}_j) = 0$ для всех $j = 1, \dots, k$, что даёт совместную систему:
   $$
   G(\mathbf{a}_1, \dots, \mathbf{a}_k) \begin{pmatrix} \alpha_1 \\ \vdots \\ \alpha_k \end{pmatrix} = \begin{pmatrix} (\mathbf{a}, \mathbf{a}_1) \\ \vdots \\ (\mathbf{a}, \mathbf{a}_k) \end{pmatrix}.
   $$
   Если $\mathbf{a}_1, \dots, \mathbf{a}_k$ линейно независимы, $\det G > 0$ и коэффициенты $\alpha_i$ единственны.

---

## 5. Метод наименьших квадратов (МНК)

В экспериментальных задачах число уравнений $m$ обычно намного больше числа неизвестных $n$, а из-за шума измерений система $AX = \mathbf{b}$ оказывается **несовместной** ($\mathbf{b}$ не лежит в линейной оболочке $L$ столбцов матрицы $A$). Как найти «наилучшее приближённое» решение? По минимизирующему свойству проекции нужно приблизить $\mathbf{b}$ его ортогональной проекцией $\operatorname{pr}_L \mathbf{b}$!

:::note[Определение (решение по методу наименьших квадратов)]
Для системы $AX = \mathbf{b}$ ($A \in M_m^n$, $\mathbf{b} \in \mathbb{R}^m$) **псевдорешением (решением по методу наименьших квадратов)** называется вектор $X \in \mathbb{R}^n$, минимизирующий сумму квадратов невязок:

$$
\sigma^2 = |AX - \mathbf{b}|^2 = \sum_{i=1}^m \left(\sum_{j=1}^n a_i^j x_j - b_i\right)^2.
$$

:::

:::note[Теорема (нормальная система МНК)]
Вектор $X \in \mathbb{R}^n$ является решением по МНК системы $AX = \mathbf{b}$ тогда и только тогда, когда он удовлетворяет **нормальной системе**:

$$
A^T A X = A^T \mathbf{b}.
$$

Нормальная система **всегда совместна**; её решение единственно тогда и только тогда, когда столбцы матрицы $A$ линейно независимы ($\operatorname{rk} A = n$).
:::

<details>
<summary>Доказательство</summary>

Обозначим через $L \subseteq \mathbb{R}^m$ линейную оболочку столбцов матрицы $A$ (то есть множество всех векторов вида $AX$). Минимизировать $|AX - \mathbf{b}|$ по $X \in \mathbb{R}^n$ означает найти такой $X$, что $AX = \operatorname{pr}_L \mathbf{b}$.

По определению проекции это эквивалентно условию $AX - \mathbf{b} \in L^\perp$, то есть ортогональности вектора $AX - \mathbf{b}$ каждому столбцу $\mathbf{a}^j$ матрицы $A$:

$$
(\mathbf{a}^j, AX - \mathbf{b}) = 0 \quad (j = 1, \dots, n) \iff A^T(AX - \mathbf{b}) = \mathbf{0} \iff A^T A X = A^T \mathbf{b}.
$$

Поскольку $\operatorname{pr}_L \mathbf{b} \in L$ всегда существует, нормальная система всегда совместна. Заметим, что $A^T A$ — это матрица Грама столбцов $A$, поэтому $A^T A$ обратима тогда и только тогда, когда столбцы $A$ линейно независимы.

</details>

:::tip[Пример (МНК для несовместной системы)]
Найдём решение по МНК для системы $\begin{cases} 2x + 3y = 0, \\ 2x + 3y = 1, \\ x - y = 2. \end{cases}$ (Первые два уравнения явно противоречат друг другу.)

Составим матрицу $A = \begin{pmatrix} 2 & 3 \\ 2 & 3 \\ 1 & -1 \end{pmatrix}$ и столбец $\mathbf{b} = \begin{pmatrix} 0 \\ 1 \\ 2 \end{pmatrix}$. Вычисляем нормальную систему:

$$
A^T A = \begin{pmatrix} 9 & 11 \\ 11 & 19 \end{pmatrix}, \qquad A^T \mathbf{b} = \begin{pmatrix} 4 \\ 1 \end{pmatrix}.
$$

Решая $\begin{cases} 9x + 11y = 4, \\ 11x + 19y = 1 \end{cases}$ по формулам Крамера ($\Delta = 171 - 121 = 50$), получаем $x = 1{,}3$, $y = -0{,}7$. Минимальная сумма квадратов невязок равна $\sigma^2 = (0{,}5)^2 + (-0{,}5)^2 + 0^2 = 0{,}5$.
:::

---

## 6. Комплексное евклидово (унитарное) пространство

Если попытаться перенести вещественное скалярное произведение $(\mathbf{z}, \mathbf{w}) = \sum z_i w_i$ на $\mathbb{C}^n$ без изменений, то длина ненулевого вектора $(1, i)^T$ окажется равной $1^2 + i^2 = 0$! Чтобы сохранить положительную определённость $(\mathbf{z}, \mathbf{z}) > 0$, во втором аргументе берётся **комплексное сопряжение**.

:::note[Определение (эрмитово скалярное произведение над $\mathbb{C}$)]
В линейном пространстве $V$ над полем $\mathbb{C}$ **скалярным произведением** $(\mathbf{a}, \mathbf{b}) \in \mathbb{C}$ называется функция со свойствами:

1. $(\mathbf{a}, \mathbf{a}) > 0$ при $\mathbf{a} \neq \mathbf{0}$ (и, в частности, $(\mathbf{a}, \mathbf{a}) \in \mathbb{R}$);
2. $(\mathbf{a}, \mathbf{b}) = \overline{(\mathbf{b}, \mathbf{a})}$ (**эрмитова симметрия**);
3. $(\lambda \mathbf{a}, \mathbf{b}) = \lambda (\mathbf{a}, \mathbf{b})$;
4. $(\mathbf{a}_1 + \mathbf{a}_2, \mathbf{b}) = (\mathbf{a}_1, \mathbf{b}) + (\mathbf{a}_2, \mathbf{b})$.

Комплексное пространство с таким скалярным произведением называется **унитарным** (или **комплексным евклидовым**).
:::

Из эрмитовой симметрии следует **полулинейность** по второму аргументу:

$$
(\mathbf{a}, \lambda \mathbf{b}) = \overline{(\lambda \mathbf{b}, \mathbf{a})} = \overline{\lambda (\mathbf{b}, \mathbf{a})} = \bar{\lambda}(\mathbf{a}, \mathbf{b}), \qquad (\mathbf{a}, \mathbf{b}_1 + \mathbf{b}_2) = (\mathbf{a}, \mathbf{b}_1) + (\mathbf{a}, \mathbf{b}_2).
$$

- **Стандартное пространство $\mathbb{C}^n$:** $(\mathbf{z}, \mathbf{w}) = \sum_{i=1}^n z_i \overline{w_i}$, длина $|\mathbf{z}| = \sqrt{\sum_{i=1}^n |z_i|^2}$.
- Угол между векторами в $\mathbb{C}^n$ обычно не вводится (так как $(\mathbf{z}, \mathbf{w})$ комплексно), но **неравенство Коши–Буняковского** $|(\mathbf{z}, \mathbf{w})| \le |\mathbf{z}|\,|\mathbf{w}|$, **ортогональность** ($(\mathbf{a}, \mathbf{b}) = 0$), **процесс Грама–Шмидта** и разложение $E = L \oplus L^\perp$ полностью сохраняются.
- Матрица Грама $G$ в унитарном пространстве является **эрмитовой**: $G^T = \overline{G}$ (на диагонали стоят вещественные неотрицательные числа).

---

## Задачи на отработку

**Задача 1 (неравенство Коши–Буняковского и угол).** Для многочленов $f(t) = 1$ и $g(t) = t$ в пространстве $P_1[t]$ со скалярным произведением $(f, g) = \int_0^1 f(t)g(t)\,dt$ найдите длины $|f|$, $|g|$, косинус угла между ними и проверьте неравенство Коши–Буняковского.

<details>
<summary>Решение</summary>

Вычислим интегралы:

$$
\begin{aligned}
(f, f) &= \int_0^1 1\,dt = 1 \implies |f| = 1, \\
(g, g) &= \int_0^1 t^2\,dt = \frac{1}{3} \implies |g| = \frac{1}{\sqrt{3}}, \\
(f, g) &= \int_0^1 t\,dt = \frac{1}{2}.
\end{aligned}
$$

Косинус угла между $f$ и $g$: $\cos\varphi = \frac{1/2}{1 \cdot (1/\sqrt{3})} = \frac{\sqrt{3}}{2} \implies \varphi = \frac{\pi}{6}$. Неравенство Коши–Буняковского выполнено строго ($\frac{1}{2} < \frac{1}{\sqrt{3}}$), так как $1$ и $t$ линейно независимы.

</details>

**Задача 2 (процесс Грама–Шмидта).** Ортогонализируйте систему векторов в $E^4$: $\mathbf{a}_1 = (1, 1, 0, 0)^T$, $\mathbf{a}_2 = (1, 0, 1, 0)^T$, $\mathbf{a}_3 = (0, 1, 1, 1)^T$, и получите ортонормальный базис $\mathbf{e}_1, \mathbf{e}_2, \mathbf{e}_3$ её линейной оболочки.

<details>
<summary>Решение</summary>

**Шаг 1.** $\mathbf{u}_1 = \mathbf{a}_1 = (1, 1, 0, 0)^T$, $|\mathbf{u}_1|^2 = 2$.

**Шаг 2.** $(\mathbf{a}_2, \mathbf{u}_1) = 1$, поэтому:

$$
\mathbf{u}_2 = \mathbf{a}_2 - \frac{1}{2}\mathbf{u}_1 = \begin{pmatrix} 1 \\ 0 \\ 1 \\ 0 \end{pmatrix} - \begin{pmatrix} 1/2 \\ 1/2 \\ 0 \\ 0 \end{pmatrix} = \begin{pmatrix} 1/2 \\ -1/2 \\ 1 \\ 0 \end{pmatrix}, \qquad |\mathbf{u}_2|^2 = \frac{1}{4} + \frac{1}{4} + 1 = \frac{3}{2}.
$$

**Шаг 3.** $(\mathbf{a}_3, \mathbf{u}_1) = 1$, $(\mathbf{a}_3, \mathbf{u}_2) = -\frac{1}{2} + 1 = \frac{1}{2}$, поэтому:

$$
\mathbf{u}_3 = \mathbf{a}_3 - \frac{1}{2}\mathbf{u}_1 - \frac{1/2}{3/2}\mathbf{u}_2 = \begin{pmatrix} 0 \\ 1 \\ 1 \\ 1 \end{pmatrix} - \begin{pmatrix} 1/2 \\ 1/2 \\ 0 \\ 0 \end{pmatrix} - \begin{pmatrix} 1/6 \\ -1/6 \\ 1/3 \\ 0 \end{pmatrix} = \begin{pmatrix} -2/3 \\ 2/3 \\ 2/3 \\ 1 \end{pmatrix}.
$$

Проверка ортогональности: $(\mathbf{u}_3, \mathbf{u}_1) = 0$, $(\mathbf{u}_3, \mathbf{u}_2) = -\frac{1}{3} - \frac{1}{3} + \frac{2}{3} = 0$, а $|\mathbf{u}_3|^2 = \frac{4+4+4+9}{9} = \frac{21}{9} = \frac{7}{3}$.

**Шаг 4 (нормировка).**

$$
\mathbf{e}_1 = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \\ 0 \\ 0 \end{pmatrix}, \qquad
\mathbf{e}_2 = \frac{1}{\sqrt{6}}\begin{pmatrix} 1 \\ -1 \\ 2 \\ 0 \end{pmatrix}, \qquad
\mathbf{e}_3 = \frac{1}{\sqrt{21}}\begin{pmatrix} -2 \\ 2 \\ 2 \\ 3 \end{pmatrix}.
$$

</details>

**Задача 3 (ортогональная проекция и расстояние до подпространства).** В пространстве $E^4$ найдите ортогональную проекцию, ортогональную составляющую и расстояние от вектора $\mathbf{x} = (1, 2, 3, 0)^T$ до подпространства $L = \langle (1, 1, 0, 0)^T,\; (0, 0, 1, 1)^T \rangle$.

<details>
<summary>Решение</summary>

Порождающие векторы $\mathbf{v}_1 = (1, 1, 0, 0)^T$ и $\mathbf{v}_2 = (0, 0, 1, 1)^T$ уже ортогональны: $(\mathbf{v}_1, \mathbf{v}_2) = 0$.

$$
\operatorname{pr}_L \mathbf{x} = \frac{(\mathbf{x}, \mathbf{v}_1)}{|\mathbf{v}_1|^2}\mathbf{v}_1 + \frac{(\mathbf{x}, \mathbf{v}_2)}{|\mathbf{v}_2|^2}\mathbf{v}_2 = \frac{3}{2}\begin{pmatrix} 1 \\ 1 \\ 0 \\ 0 \end{pmatrix} + \frac{3}{2}\begin{pmatrix} 0 \\ 0 \\ 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3/2 \\ 3/2 \\ 3/2 \\ 3/2 \end{pmatrix}.
$$

Ортогональная составляющая:

$$
\operatorname{ort}_L \mathbf{x} = \mathbf{x} - \operatorname{pr}_L \mathbf{x} = \begin{pmatrix} -1/2 \\ 1/2 \\ 3/2 \\ -3/2 \end{pmatrix}.
$$

Расстояние от $\mathbf{x}$ до $L$ равно длине перпендикуляра:

$$
\rho(\mathbf{x}, L) = |\operatorname{ort}_L \mathbf{x}| = \sqrt{\frac{1}{4} + \frac{1}{4} + \frac{9}{4} + \frac{9}{4}} = \sqrt{5}.
$$

</details>

**Задача 4 (метод наименьших квадратов).** С помощью МНК подберите линейную функцию $y = kx + b$, наилучшим образом приближающую точки $(0, 1)$, $(1, 2)$, $(2, 2)$, $(3, 4)$.

<details>
<summary>Решение</summary>

Подстановка точек даёт несовместную систему относительно $(k, b)$:

$$
A\begin{pmatrix} k \\ b \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 1 & 1 \\ 2 & 1 \\ 3 & 1 \end{pmatrix} \begin{pmatrix} k \\ b \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \\ 2 \\ 4 \end{pmatrix} = \mathbf{y}.
$$

Составим нормальную систему $A^T A \begin{pmatrix} k \\ b \end{pmatrix} = A^T \mathbf{y}$:

$$
A^T A = \begin{pmatrix} 0+1+4+9 & 0+1+2+3 \\ 0+1+2+3 & 1+1+1+1 \end{pmatrix} = \begin{pmatrix} 14 & 6 \\ 6 & 4 \end{pmatrix}, \qquad
A^T \mathbf{y} = \begin{pmatrix} 0+2+4+12 \\ 1+2+2+4 \end{pmatrix} = \begin{pmatrix} 18 \\ 9 \end{pmatrix}.
$$

Решаем систему $\begin{cases} 14k + 6b = 18, \\ 6k + 4b = 9 \end{cases}$ ($\Delta = 56 - 36 = 20$):

$$
k = \frac{72 - 54}{20} = 0{,}9, \qquad b = \frac{126 - 108}{20} = 0{,}9.
$$

**Ответ:** $y = 0{,}9x + 0{,}9$.

</details>

**Задача 5 (теоретическая: унитарное пространство и комплексная матрица Грама).**
1. Почему в $\mathbb{C}^n$ стандартное скалярное произведение задаётся как $\sum_{i=1}^n z_i \overline{w_i}$, а не $\sum_{i=1}^n z_i w_i$?
2. Верно ли, что $(\mathbf{a}, \mathbf{b}) = (\mathbf{b}, \mathbf{a})$ в унитарном пространстве? Чему равно $(\mathbf{a}, i\mathbf{b})$, если $(\mathbf{a}, \mathbf{b}) = 3 + 2i$?

<details>
<summary>Решение</summary>

**1.** Если положить $\langle \mathbf{z}, \mathbf{w} \rangle = \sum z_i w_i$, то нарушится положительная определённость: для ненулевого вектора $\mathbf{z} = (1, i)^T$ имеем $\langle \mathbf{z}, \mathbf{z} \rangle = 1^2 + i^2 = 0$, а для $\mathbf{z} = (0, i)^T$ вообще $\langle \mathbf{z}, \mathbf{z} \rangle = -1 < 0$. Комплексное сопряжение второго аргумента даёт $\sum z_i \overline{z_i} = \sum |z_i|^2 > 0$ при $\mathbf{z} \neq \mathbf{0}$.

**2.** В общем случае $(\mathbf{a}, \mathbf{b}) \neq (\mathbf{b}, \mathbf{a})$ — выполняется эрмитова симметрия $(\mathbf{b}, \mathbf{a}) = \overline{(\mathbf{a}, \mathbf{b})}$. По свойству полулинейности по второму аргументу:

$$
(\mathbf{a}, i\mathbf{b}) = \bar{i}\,(\mathbf{a}, \mathbf{b}) = -i\,(3 + 2i) = 2 - 3i.
$$

</details>
