# Demoblaze Testing
### Introduction
On initial inspection, Demoblaze has the appearance of a typical online store, providing people with the opportunity to buy various devices such as mobile phones, laptops and monitors. It is the case however that the website is owned by Blazemeter, a testing company and the website is but a sandbox for educational purposes. The purpose of this testing strategy is to explore and apply a variety of testing techniques to identify some of the intentional faults within the application as well as exercise technical skills. The objective of this report will be to analyse the applications functionality and code to identify risks and assess if it meets quality standards

### Strategy
- Test the application with automation in 5 key areas of interest.
- Tests should identify and assess code and functionality to identify bugs and provide assurancs about the quality of user workflows.
- Given the nature of the website, should these areas fail to work, the website should be deemed unsuitable for public use. Given the finite number of cases permitted for the experiment we should try to prove it is broken if possible (and then work backwards)
- The automation should be well laid out and efficient, allowing for easy scaling in the future should further tests be desired.

The website should allow a new customer to create an account:
- Testing the submission provides user with feedback on success
- Testing the user can access their account through sign in screen
- Testing others cant access the same account if they enter the wrong password
  
The website uses a filter bar to allow users to browse products:
- Testing each of the toggles in turn to confirm the correct types of product are returned
- Test to confirm that all of the correct product are returned
  
The website allows people to purchase products:
- A customer should be able to add an item to their shopping basket
- A customer should be able to change their mind and remove an item from their basket
- A customer should be able to purchase a product from the website if they provide appropriate payment and receive a confirmation
  
The website is intended for use by customers of potentially all sorts, accessibility is key
- Accesibility methods such as tabbing should provide a friendly user experience
- Elements, labels etc. should be concisely labelled
- Mobile devices, small screens etc. should still provide an efficient user friendly experience

Feedback should be provided on all actions where possible, for example
- Creating accounts
- Placing orders
- Missing input from fields

The website should be secure
- An adversary should not be able to use the login screen to gain access to a secure account through injection attacks

Assumptions and limitations to consider:
- The application could be considered something of a black box for testing.
- We have no knowledge of the databases and/or services which exist on the backend
- We have access to the UI and the ability to examine any code which is accessible within the browser
- We should limit particular kinds of testing such as load testing (avoid tools such as gatling which may dirupt this "testing website" as that may fall outside the scope of the exercise)
  
<img width="3048" height="1148" alt="Untitled whiteboard 2026-01-28" src="https://github.com/user-attachments/assets/2f660467-2979-40c1-b73f-869db0d4339a" />

### Design Decisions
For the purposes of this exercise assumptions will be made and justifications given based on these (please take it with a pinch of salt). The Automation will be implemented using Playwright and testscript. The combination is ideal as it provides resilient and flexible tests which run fast and can be run in parallel. This is essential when tackling larger test suites. It also supports many valuable scenarios such as the handling of iframes and emulation of devices. The  intial implementation of five tests will be structured in such a way (using fixtures etc.) to support a scalable solution, which in the future could be enlarged.

### Results
Throughout the exercise I was able to identify and capture *alot* of issues in the website. I felt most comfortable in the enviromnet of using exploratory testing to navigate through the website, examining its elements and its code in order to pick through the issues and identify their route causes. Both functional and non functional bugs have been identified.

Most importantly, it is strongly advised that the website should not be used by customers due to security vulnerabilities.

- Bug ID: 001 - SQL injection attack
-Description: Access login screen, provide input into username and password fields of ‘OR 0 = 0’. Upon submission the user will be logged in. This indicates a lack of sanitisation of user input and an ability to gain access to databases and secure information such as payment details and user details as well as potentially deletion of this information. This causes one of the automation tests to fail.

- Bug ID: 002 - Missing currency sign
-Description: Select an item to add to the cart. Observe it has a currency icon. Add the item to the shopping cart. Navigate to the checkout screen. Observe that the currency field is missing a “currency icon”

- Bug ID: 003 - Missing decimal places on prices 
-Description: It is good/common practice to include decimal places when buying/selling goods, even if your products are all in whole pounds. It is the case that throughout the site the numbers being dealt with are in whole pounds

- Bug ID: 004 - Missing postage + fees
-Description: There seems to be no indication/clarification to the user about the websites P&P fees or the system by which they will be delivered. It is good practice to provide clarification to the user if this service is free (as well as being good for business). If additional fees are to be added, they are not being displayed or discussed in the checkout screen

- Bug ID: 005 - Items being listed individually on cart screen
-Description: Navigate to an item, add two to the cart. Navigate to the cart screen. Observe that the two items are listed on after another. Better website design would be to list the two items in a single row with a quantity column to indicate the number in cart.

- Bug ID: 006 - X for column header on cart screen
-Description: Add item to cart, navigate to the cart screen. Observe that the removal button column header is an “X”. To a user with a visual impairment, any supporting tools or services they may be using will provide confusing feedback about the purpose of this column. Good practice would be to have the header as “Remove item from cart”

- Bug ID: 007 - “Pic” header
-Description: On the checkout screen, the header for the illustration of a product in the trolley column is “Pic”. Abbreviations such as this are inappropriate and can cause confusion making the site inaccessible to some.

- Bug ID: 008 - Creditcard being displayed as single word in prompt box
-Description: Add item to cart, navigate to cart and click “Place order”. Attempt to click the Purchase button without filling in all/any/the credit card field. The displayed prompt box will inform the user “Please fill out Name and Creditcard.” 

- Bug ID: 009 - Place order form fields may be incorrect
-Description: We should seek clarification with client on these issues.
The place order form has no requirement that the user provides the month and/or year fields. If these are the expiration fields for the credit card they should be compulsory as a transaction cant be made without them.
If these fields are associated with the credit card, they should be relabelled to provide clarification that is what they are for and grouped with the credit card number field in its own box.
If the website intends on delivering products it should be the case that the address fields are required 

- Bug ID: 010 - Inconsistency between “usd” and “$” labelling on values
-Description: The prices on items use icons (for example $). The checkout screen is using “usd” after the value amount. It should be the case that they are the same for consistency.

- Bug ID: 011- : An order can be placed without any items in the cart
-Description: Navigate to the Cart screen. It is possible to click the Place order button if no items are in the cart. It is possible to complete the order form and click purchase even without items in the cart. We should hide or disable the “Place order” button from the user if they do not have anything in their cart. We should provide validation on any request to place an order to determine if there are items in the cart, if no such items exist we should not process the order but instead feedback to the user that an error has occurred. We should log the issue to explore and understand what actions the user has been taken to do this (potential signs of attempting security exploits)

- Bug ID: 012 - Carousel visible on item listings
-Description: Within the product images in item listings, a carousel is being rendered. It should be the case that either the image is nested within a conditional carousel, or no carousel should be present at all if there is only one image available.

- ``<div class="product-image">
          <div id="myCarousel-2" class="carousel slide">
            <ol class="carousel-indicators">
              <li data-target="#myCarousel-2" data-slide-to="0" class=""></li>
              <li data-target="#myCarousel-2" data-slide-to="1" class="active"></li>
              <li data-target="#myCarousel-2" data-slide-to="2" class=""></li>
            </ol>
            <div class="carousel-inner" id="imgp">
            <div class="item active"><img width="400" height="280" src="imgs/galaxy_s6.jpg" alt=""></div></div>``


- Bug ID: 013 - “Hidden” button is hiding navbar
-Description: If a user with accessibility issues (or simply by accident) tabs to the first element on the page, they will select a toggle which hides the navbar of the website, rending the rest of the functionality largely inaccessible. It should be the case that if such functionality is desired. The button should always be visible and accessible to the user.
<button class="navbar-toggler navbar-toggler-right" type="button" data-toggle="collapse" data-target="#navbarExample" aria-controls="navbarExample" aria-expanded="true" aria-label="Toggle navigation">

- Bug ID: 014 - Incorrect description for specific listings 
-Description: The Mac monitor listing is named as 24” but describing itself as being 27”. The listing contains 2 images of monitors, one is 24” and one appears to be 27” it is hard to identify if the mistake is in the name or in the description.

- Bug ID: 015 - Contact us form is not submitting
-Description: Enter information into the contact us form for all fields and click submit. Inspection of the network traffic reveals that no network request is being made. Instead it is refreshing the page. 
Inspection of the javascript associated with the function reveals this to be the case:

````function send() {
  document.getElementById("recipient-email").value = "";
  document.getElementById("recipient-name").value = "";
  document.getElementById("message-text").value = "";
  alert('Thanks for the message!!');
  $('#exampleModal').modal('hide');
  location.reload();
}````

- Bug ID:016 - Lacking mobile support
-Description: Using mobile device emulators it was possible to assess the efficiency and accessibility of the application on mobile smart devices. The application fails to gracefully handle mobile devices/small screens, its carousel fails to render correctly on the screen and the user bar appears across two lines. Selecting products renders the product page partially over the user bar. The submission form renders input fields which extend outside of its form.

- Bug ID: 017 - Contact us form missing validation
-Description: None of the fields in the contact us form are required fields. It is therefore the case someone can send many empty requests without any validation. A captcha would help to prevent abuse of this functionality by a malicious adversary who may wish to inundate the services. Validation also helps to stop genuine user errors. It should be the case that all of the fields are required so that raised issues can be responsed to.

- Bug ID: 018 - Poor naming conventions in HTML elements
-Description: The naming conventions being used throughout the HTML for its elements and IDs etc. could potentially be very confusing and lead to serious issues in both the development and testing of the application. It is the case that the signup element is called “signin2” and the login is called “login2”. These should be renamed “signup” and “login” to reduce ambiguity between them. Their modals follow a similar naming convention issue.

- Bug ID: 019 - Filter bar returns wrong number of elements upon occasion. 
-Description: Click categories, phones, laptops. The filter will return two pages of content, by which the second page will contain the paginated content of also the monitors page. This causes one of the automation tests to fail.


