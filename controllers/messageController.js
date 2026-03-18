const Message = require("../models/Message");

exports.getMessages = async (req,res)=>{

  try{

    const messages = await Message.find({
      taskId:req.params.taskId
    })
    .populate("sender","name")
    .sort({createdAt:1});

    res.json(messages);

  }catch(err){

    console.error(err);

    res.status(500).json({
      message:"Failed to fetch messages"
    });

  }

};


exports.sendMessage = async (req,res)=>{

  try{

    const {text} = req.body;

    const message = await Message.create({

      taskId:req.params.taskId,
      sender:req.user.id,
      text

    });

    const populated = await message.populate("sender","name");

    res.json(populated);

  }catch(err){

    console.error(err);

    res.status(500).json({
      message:"Failed to send message"
    });

  }

};