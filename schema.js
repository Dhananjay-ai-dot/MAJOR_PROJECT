const Joi = require('joi');

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title:Joi.string().required(),
        description:Joi.string().required(),
        location:Joi.string().required(),
        country:Joi.string().required(),
        price:Joi.number().required().min(0),
        image: Joi.string().allow("",null),

        category: Joi.string().optional(),

        socialLinks: Joi.object({
            facebook: Joi.string().allow("", null),
            instagram: Joi.string().allow("", null),
            linkedin: Joi.string().allow("", null)
        }).optional()
    }).required()
});

//server side schema for reviews =>no empty reviews

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        comment: Joi.string().required()
    }).required()       //.required =>means its neccesaary
});