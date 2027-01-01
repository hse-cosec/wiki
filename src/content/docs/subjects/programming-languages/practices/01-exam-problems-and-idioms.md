---
title: Практика 1. Разбор экзаменационных билетов и идиом C++
description: Разбор реальных экзаменационных вопросов по C++20 — ranges/views, концепции и requires-выражения, bit_cast, вариадические шаблоны, <=> (strong_ordering), литералы chrono, модули и сопрограммы.
status: AI-draft
source: 76655_япы2_pdf_pdf.md, Ответник_ЯПы_1_курс_2_модуль_pdf.md, Ответник_ЯПЫ_2_курс_2_модуль_pdf.md
sidebar:
  order: 1
---

Ниже собраны типовые вопросы из экзаменационных билетов по современному C++ (C++20) с подробными разборами под спойлерами.

## Задача 1. Ленивые представления `std::views::filter` и `std::views::take`

```cpp
std::vector<int> coll{25, 42, 2, 0, 122, 5, 7};
auto filt = std::views::filter(coll, [](auto e) { return e % 3 == 0; });
for (auto e : std::views::take(filt, 5))
    std::cout << e << ", ";
```

Поясните вторую строчку. Что изменится, если результат `std::views::filter(...)` не сохранить в переменную?

<details>
<summary>Разбор</summary>

`std::views::filter` создаёт **ленивое представление** (*view*), которое **не копирует** элементы `coll`, а лишь хранит ссылку на диапазон и предикат. Элементы проверяются на `e % 3 == 0` по мере итерации в цикле `for` (выведется `42, 0, `).

Если написать `std::views::filter(coll, ...);` без сохранения результата (как в отдельном операторе), временное представление мгновенно уничтожается и никак не влияет на исходный вектор `coll` (предупреждение `[[nodiscard]]`).

</details>

## Задача 2. Продление времени жизни временного объекта и `const auto&`

```cpp
std::vector<int> GenerateValues();
const auto& val = GenerateValues();
auto pos = std::ranges::find(val, 42);
std::cout << *pos << std::endl;
```

Допустимо ли заменить `const auto&` на `auto&` (или `&&` на `&`)?

<details>
<summary>Разбор</summary>

**Нет**, заменить на неконстантную `lvalue`-ссылку (`auto&`) нельзя: функция `GenerateValues()` возвращает временный объект (`prvalue`). В C++ к `rvalue` нельзя привязать неконстантную `lvalue`-ссылку — допустимы только `const auto&` или `auto&&` (в обоих случаях время жизни временного объекта продлевается до конца области видимости ссылки).

</details>

## Задача 3. Логические комбинации в `requires`

```cpp
template <typename T>
    requires std::convertible_to<T, int>
          && (!std::convertible_to<int, T>)
void foo(T x);
```

В каких случаях шаблон будет доступен?

<details>
<summary>Разбор</summary>

Шаблон доступен только для типов `T`, которые **неявно преобразуются в `int`**, но при этом **`int` не может неявно преобразоваться в `T`**. Например, для обычного (не scoped) `enum` или класса с не-`explicit` `operator int()` и без не-`explicit` конструктора от `int`.

</details>

## Задача 4. `std::bit_cast` и порядок байтов

```cpp
std::uint8_t b = 0b1000'0001;
auto bc = std::bit_cast<char>(b);
```

Какое битовое представление получит `bc` на архитектуре `std::endian::big`?

<details>
<summary>Разбор</summary>

`0b1000'0001`. Размер `std::uint8_t` и `char` равен **1 байту**, поэтому порядок байтов (*endianness*) на побитовое копирование одного байта никак не влияет: `std::bit_cast` точно переносит те же 8 бит. (Значение при интерпретации как знаковый `signed char` на доп. коде будет $-127$.)

</details>

## Задача 5. Проверка ограничений в `requires`-выражении

```cpp
template <typename T>
concept EqNoexcept = requires(T v) {
    { v == v };
    { v == v } noexcept;
    { v == v } -> std::convertible_to<bool>;
};
```

Поясните назначение каждой из трёх строк внутри `requires`.

<details>
<summary>Разбор</summary>

1. `{ v == v };` — выражение `v == v` должно быть синтаксически и семантически корректным.
2. `{ v == v } noexcept;` — операция `v == v` должна быть объявлена как не бросающая исключения (`noexcept`).
3. `{ v == v } -> std::convertible_to<bool>;` — тип результата выражения `v == v` должен удовлетворять концепту `std::convertible_to<bool>` (быть неявно преобразуемым к `bool`).

</details>

## Задача 6. Распаковка пачки параметров с индексацией

```cpp
template <typename A, typename... B>
void func1(B... b);

template <typename A, typename... B>
void func2(A const& a, B... b) {
    func1(a[b]...);
}
```

Поясните выражение `func1(a[b]...);`.

<details>
<summary>Разбор</summary>

`a[b]...` — **распаковка пачки параметров** с образцом `a[b]`. Если переданы аргументы `b1, b2, b3`, вызов раскроется в:

```cpp
func1(a[b1], a[b2], a[b3]);
```

При этом все элементы `b...` используются как индексы для одного и того же объекта `a`.

</details>

## Задача 7. Сравнение `-1 < x` с беззнаковым `unsigned int`

```cpp
unsigned int x = 17;
auto result = -1 < x;
```

Какой тип и значение получит `result`?

<details>
<summary>Разбор</summary>

Тип `result` — `bool`, значение — **`false`**. По правилам обычных арифметических преобразований знаковый `int` (`-1`) приводится к `unsigned int` и превращается в `UINT_MAX` ($2^{32} - 1$ на 32-битном `int`), что больше `17`.

</details>

## Задача 8. Концепт vs. type trait в `requires`

```cpp
template <typename T>
    requires std::integral<std::remove_reference_t<decltype(*std::declval<T>())>>
void bar(T x);
```

Можно ли заменить `std::integral` на `std::is_integral`?

<details>
<summary>Разбор</summary>

**Нет.** `std::integral` — это концепт (вычисляется в `bool`), а `std::is_integral<U>` — шаблон структуры из `<type_traits>`. В ограничении `requires` нужно либо использовать концепт `std::integral<U>`, либо булево значение `std::is_integral_v<U>` (или `std::is_integral<U>::value`).

</details>

## Задача 9. Составные концепты и `using`-псевдонимы

```cpp
using Vec = std::vector<int>;
```

и фрагмент билета:

```cpp
template <typename T>
    requires (sizeof(T) > 4)
          && requires { typename T::value_type; }
          && std::input_iterator<T>
void process(T it);
```

Поясните значение конструкций.

<details>
<summary>Разбор</summary>

- `using Vec = std::vector<int>;` объявляет псевдоним типа `Vec` (аналог `typedef`, но поддерживающий шаблонные псевдонимы).
- Во втором фрагменте:
  1. `sizeof(T) > 4` — размер типа `T` строго больше 4 байт;
  2. `requires { typename T::value_type; }` — требование типа: у `T` должен быть вложенный тип `value_type`;
  3. `std::input_iterator<T>` — `T` должен удовлетворять концепту входного итератора.

</details>

## Задача 10. Короткие вопросы по C++20

1. **`auto c = u8'@';`** — какой тип будет выведен?
2. **`auto a = 1s;`** (с `using namespace std::chrono_literals;`) — какой тип будет выведен?
3. **`import name : B;`** — что означает?
4. **`return std::suspend_always();`** — где используется?
5. **Оператор `<=>` с `std::strong_ordering`** — что возвращает?

<details>
<summary>Ответы</summary>

1. В C++20 выводится **`char8_t`** (в C++17 был `char`).
2. **`std::chrono::seconds`** (суффикс `s` из `std::chrono_literals`).
3. Импорт **раздела (partition) `B`** модуля C++20 с именем `name`.
4. В сопрограммах (в `initial_suspend` / `final_suspend` объекта `promise_type`) для безусловной приостановки сопрограммы.
5. Одно из значений `std::strong_ordering::less`, `equal`, `greater` (сильный порядок, позволяющий компилятору синтезировать операторы сравнения).

</details>
